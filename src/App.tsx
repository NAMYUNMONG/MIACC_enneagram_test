import React, { useEffect, useMemo, useRef, useState } from 'react';
import { QUESTIONS, TEST_VERSION, validateAnswers } from './lib/score';
import { createStratifiedOrder } from './lib/shuffle';
import { clearSession, loadSession, saveSession } from './lib/storage';
import type { AppStep, PersistedSession, ScoreValue } from './lib/types';
import { Home } from './pages/Home';
import { Test } from './pages/Test';
import { Review } from './pages/Review';
import { Result } from './pages/Result';

const QUESTION_MAP = new Map(QUESTIONS.map((q) => [q.id, q]));

function stepFromHash(): AppStep {
  const hash = window.location.hash.replace(/^#\/?/, '').trim();
  if (hash === 'test' || hash === 'review' || hash === 'result') {
    return hash;
  }
  return 'home';
}

function setHashForStep(step: AppStep) {
  const target = step === 'home' ? '#/' : `#/${step}`;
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

  const [step, setStep] = useState<AppStep>(() => {
    const requested = stepFromHash();
    const s = initialRead.session;
    if (requested === 'result') {
      if (s && validateAnswers(s.answers).valid) return 'result';
      return 'home';
    }
    if (requested === 'review') {
      if (s && Object.keys(s.answers).length > 0) return 'review';
      return 'home';
    }
    if (requested === 'test') {
      if (s && s.order.length === QUESTIONS.length) return 'test';
      return 'home';
    }
    return 'home';
  });

  // 누적 활동 시간 (초 단위, 검사 화면에서 활성 탭일 때만 누적)
  const sessionRef = useRef<PersistedSession | null>(session);
  sessionRef.current = session;

  useEffect(() => {
    setHashForStep(step);
    window.scrollTo({ top: 0, behavior: 'auto' });
  }, [step]);

  useEffect(() => {
    const onHashChange = () => {
      const requested = stepFromHash();
      const s = sessionRef.current;
      if (requested === 'result') {
        if (s && validateAnswers(s.answers).valid) {
          setStep('result');
        } else {
          setStep('home');
        }
      } else if (requested === 'review') {
        if (s && Object.keys(s.answers).length > 0) {
          setStep('review');
        } else {
          setStep('home');
        }
      } else if (requested === 'test') {
        if (s && s.order.length === QUESTIONS.length) {
          setStep('test');
        } else {
          setStep('home');
        }
      } else {
        setStep('home');
      }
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
      setStep('home');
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
    setStep('home');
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

  const handleExitHome = () => {
    setEditingFromReview(false);
    setStep('home');
  };

  return (
    <div className="app-root">
      <a href="#main-content" className="skip-link">
        본문으로 바로가기
      </a>

      {step === 'home' && (
        <Home
          session={session}
          storageAvailable={storageAvailable}
          corruptedNotice={corruptedNotice}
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
          onAnswer={handleAnswer}
          onMoveIndex={handleMoveIndex}
          onFinishToReview={handleFinishToReview}
          onExitHome={handleExitHome}
        />
      )}

      {step === 'review' && session && (
        <Review
          order={session.order}
          questionMap={QUESTION_MAP}
          answers={session.answers}
          onEditQuestion={handleEditFromReview}
          onGoToResult={handleViewResult}
          onGoHome={handleExitHome}
        />
      )}

      {step === 'result' && session && validateAnswers(session.answers).valid && (
        <Result
          answers={session.answers}
          order={session.order}
          activeSeconds={session.activeSeconds}
          onRestartNew={handleStartNew}
          onClearRecord={handleClearRecord}
        />
      )}
    </div>
  );
};
