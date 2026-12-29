import React, { useEffect, useMemo, useRef, useState } from 'react';
import { QUESTIONS, TEST_VERSION, validateAnswers } from './lib/score';
import { createStratifiedOrder } from './lib/shuffle';
import { clearSession, loadSession, saveSession } from './lib/storage';
import { ENNEAGRAM_ENABLED } from './lib/featureFlags';
import type { AppStep, PersistedSession, ScoreValue } from './lib/types';
import { Main } from './pages/Main';
import { Home } from './pages/Home';
import { Test } from './pages/Test';
import { Review } from './pages/Review';
import { Result } from './pages/Result';
import { Sharing } from './pages/Sharing';

const QUESTION_MAP = new Map(QUESTIONS.map((q) => [q.id, q]));

function stepFromHash(): AppStep {
  const hash = window.location.hash.replace(/^#\/?/, '').trim();
  if (hash === 'intro') return 'home';
  if (hash === 'test' || hash === 'review' || hash === 'result' || hash === 'sharing') {
    return hash;
  }
  return 'main';
}

function setHashForStep(step: AppStep) {
  const target =
    step === 'main' ? '#/' : step === 'home' ? '#/intro' : `#/${step}`;
  if (window.location.hash !== target) {
    window.location.hash = target;
  }
}

export const App: React.FC = () => {
  const initialRead = useMemo(() => loadSession(), []);
  const [session, setSession] = useState<PersistedSession | null>(initialRead.session);
  const [storageAvailable] = useState<boolean>(initialRead.storageAvailable);
  const [corruptedNotice, setCorruptedNotice] = useState<boolean>(
    initialRead.corruptedOrOutdated
  );
  const [editingFromReview, setEditingFromReview] = useState<boolean>(false);

  const resolveAllowedStep = (requested: AppStep, s: PersistedSession | null): AppStep => {
    if (requested === 'sharing' || requested === 'main') {
      return requested;
    }
    if (!ENNEAGRAM_ENABLED) {
      return 'main';
    }
    if (requested === 'home') {
      return 'home';
    }
    if (requested === 'result') {
      return s && validateAnswers(s.answers).valid ? 'result' : 'main';
    }
    if (requested === 'review') {
      return s && Object.keys(s.answers).length > 0 ? 'review' : 'main';
    }
    if (requested === 'test') {
      return s && s.order.length === QUESTIONS.length ? 'test' : 'main';
    }
    return 'main';
  };

  const [step, setStep] = useState<AppStep>(() =>
    resolveAllowedStep(stepFromHash(), initialRead.session)
  );

  const sessionRef = useRef<PersistedSession | null>(session);
  sessionRef.current = session;

  useEffect(() => {
    setHashForStep(step);
    window.scrollTo({ top: 0, behavior: 'auto' });
  }, [step]);

  useEffect(() => {
    const onHashChange = () => {
      setStep(resolveAllowedStep(stepFromHash(), sessionRef.current));
    };
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, []);

  useEffect(() => {
    if (step !== 'test') return;
    const timer = window.setInterval(() => {
      if (document.visibilityState !== 'visible') return;
      setSession((prev) => {
        if (!prev) return prev;
        const next: PersistedSession = {
          ...prev,
          activeSeconds: prev.activeSeconds + 1,
          updatedAt: new Date().toISOString()
        };
        saveSession(next);
        return next;
      });
    }, 1000);
    return () => window.clearInterval(timer);
  }, [step]);

  const persistAndSet = (next: PersistedSession) => {
    setSession(next);
    saveSession(next);
  };

  const handleGoMain = () => {
    setEditingFromReview(false);
    setStep('main');
  };

  const handleGoTestIntro = () => {
    setEditingFromReview(false);
    setStep('home');
  };

  const handleGoSharing = () => {
    setEditingFromReview(false);
    setStep('sharing');
  };

  const handleStartNew = () => {
    setCorruptedNotice(false);
    setEditingFromReview(false);
    const fresh: PersistedSession = {
      version: TEST_VERSION,
      order: createStratifiedOrder(),
      currentIndex: 0,
      answers: {},
      step: 'test',
      activeSeconds: 0,
      updatedAt: new Date().toISOString()
    };
    persistAndSet(fresh);
    setStep('test');
  };

  const handleResume = () => {
    if (!session) {
      handleStartNew();
      return;
    }
    setEditingFromReview(false);
    const firstUnanswered = session.order.findIndex((id) => !session.answers[id]);
    const targetIdx = firstUnanswered >= 0 ? firstUnanswered : session.currentIndex;
    const next: PersistedSession = {
      ...session,
      currentIndex: targetIdx,
      step: 'test',
      updatedAt: new Date().toISOString()
    };
    persistAndSet(next);
    setStep('test');
  };

  const handleViewResult = () => {
    if (!session || !validateAnswers(session.answers).valid) {
      setStep('main');
      return;
    }
    const next: PersistedSession = {
      ...session,
      step: 'result',
      updatedAt: new Date().toISOString()
    };
    persistAndSet(next);
    setStep('result');
  };

  const handleClearRecord = () => {
    clearSession();
    setSession(null);
    setEditingFromReview(false);
    setStep('main');
  };

  const handleAnswer = (questionId: string, value: ScoreValue) => {
    setSession((prev) => {
      if (!prev) return prev;
      const next: PersistedSession = {
        ...prev,
        answers: {
          ...prev.answers,
          [questionId]: value
        },
        updatedAt: new Date().toISOString()
      };
      saveSession(next);
      return next;
    });
  };

  const handleMoveIndex = (nextIndex: number) => {
    setSession((prev) => {
      if (!prev) return prev;
      const clamped = Math.max(0, Math.min(prev.order.length - 1, nextIndex));
      const next: PersistedSession = {
        ...prev,
        currentIndex: clamped,
        step: 'test',
        updatedAt: new Date().toISOString()
      };
      saveSession(next);
      return next;
    });
  };

  const handleFinishToReview = () => {
    setEditingFromReview(false);
    setSession((prev) => {
      if (!prev) return prev;
      const next: PersistedSession = {
        ...prev,
        step: 'review',
        updatedAt: new Date().toISOString()
      };
      saveSession(next);
      return next;
    });
    setStep('review');
  };

  const handleEditFromReview = (orderIndex: number) => {
    setEditingFromReview(true);
    setSession((prev) => {
      if (!prev) return prev;
      const next: PersistedSession = {
        ...prev,
        currentIndex: orderIndex,
        step: 'test',
        updatedAt: new Date().toISOString()
      };
      saveSession(next);
      return next;
    });
    setStep('test');
  };

  return (
    <div className="app-root">
      <a href="#main-content" className="skip-link">
        본문으로 바로가기
      </a>

      {step === 'main' && (
        <Main
          session={session}
          onGoTestIntro={handleGoTestIntro}
          onGoSharing={handleGoSharing}
          onGoResultDirect={handleViewResult}
        />
      )}

      {step === 'home' && (
        <Home
          session={session}
          storageAvailable={storageAvailable}
          corruptedNotice={corruptedNotice}
          onGoMain={handleGoMain}
          onStartNew={handleStartNew}
          onResume={handleResume}
          onViewResult={handleViewResult}
          onClearRecord={handleClearRecord}
        />
      )}

      {step === 'test' && session && (
        <Test
          order={session.order}
          questionMap={QUESTION_MAP}
          currentIndex={session.currentIndex}
          answers={session.answers}
          editingFromReview={editingFromReview}
          onGoMain={handleGoMain}
          onAnswer={handleAnswer}
          onMoveIndex={handleMoveIndex}
          onFinishToReview={handleFinishToReview}
          onExitHome={handleGoTestIntro}
        />
      )}

      {step === 'review' && session && (
        <Review
          order={session.order}
          questionMap={QUESTION_MAP}
          answers={session.answers}
          onGoMain={handleGoMain}
          onEditQuestion={handleEditFromReview}
          onGoToResult={handleViewResult}
          onGoHome={handleGoTestIntro}
        />
      )}

      {step === 'result' && session && validateAnswers(session.answers).valid && (
        <Result
          answers={session.answers}
          order={session.order}
          activeSeconds={session.activeSeconds}
          onGoMain={handleGoMain}
          onGoSharing={handleGoSharing}
          onRestartNew={handleStartNew}
          onClearRecord={handleClearRecord}
        />
      )}

      {step === 'sharing' && (
        <Sharing session={session} onGoMain={handleGoMain} />
      )}
    </div>
  );
};
