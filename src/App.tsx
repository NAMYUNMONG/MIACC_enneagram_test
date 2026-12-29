import React, { useEffect, useMemo, useRef, useState } from 'react';
import { QUESTIONS, TEST_VERSION, validateAnswers } from './lib/score';
import { createStratifiedOrder } from './lib/shuffle';
import { clearSession, loadSession, saveSession } from './lib/storage';
import { ENNEAGRAM_ENABLED } from './lib/featureFlags';
import {
  parseHashToRoute,
  resolveAllowedRoute,
  routeToHash,
  type RouteView
} from './lib/router';
import type { PersistedSession, ScoreValue } from './lib/types';
import { Main } from './pages/Main';
import { Home } from './pages/Home';
import { Test } from './pages/Test';
import { Review } from './pages/Review';
import { Result } from './pages/Result';
import { Sharing } from './pages/Sharing';
import { BalancePage } from './features/activities/balance/BalancePage';
import { ValuesPage } from './features/activities/values/ValuesPage';
import { ManualPage } from './features/activities/manual/ManualPage';
import { HappinessPage } from './features/activities/happiness/HappinessPage';
import { CardsPage } from './features/activities/cards/CardsPage';

const QUESTION_MAP = new Map(QUESTIONS.map((q) => [q.id, q]));

export const App: React.FC = () => {
  const initialRead = useMemo(() => loadSession(), []);
  const [session, setSession] = useState<PersistedSession | null>(initialRead.session);
  const [storageAvailable] = useState<boolean>(initialRead.storageAvailable);
  const [corruptedNotice, setCorruptedNotice] = useState<boolean>(
    initialRead.corruptedOrOutdated
  );
  const [editingFromReview, setEditingFromReview] = useState<boolean>(false);

  const [view, setView] = useState<RouteView>(() => {
    const parsed = parseHashToRoute(window.location.hash) ?? 'main';
    return resolveAllowedRoute(parsed, initialRead.session, ENNEAGRAM_ENABLED);
  });

  const sessionRef = useRef<PersistedSession | null>(session);
  sessionRef.current = session;

  useEffect(() => {
    const targetHash = routeToHash(view);
    if (window.location.hash !== targetHash && window.location.hash !== '#main-content') {
      window.location.hash = targetHash;
    }
    window.scrollTo({ top: 0, behavior: 'auto' });
  }, [view]);

  useEffect(() => {
    const onHashChange = () => {
      const parsed = parseHashToRoute(window.location.hash);
      if (parsed === null) {
        // #main-content 등 접근성 앵커 이동 시 라우트 유지
        return;
      }
      setView(resolveAllowedRoute(parsed, sessionRef.current, ENNEAGRAM_ENABLED));
    };
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, []);

  useEffect(() => {
    if (view !== 'test') return;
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
  }, [view]);

  const persistAndSet = (next: PersistedSession) => {
    setSession(next);
    saveSession(next);
  };

  const navigateTo = (target: RouteView) => {
    setEditingFromReview(false);
    setView(resolveAllowedRoute(target, sessionRef.current, ENNEAGRAM_ENABLED));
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
    setView('test');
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
    setView('test');
  };

  const handleViewResult = () => {
    if (!ENNEAGRAM_ENABLED || !session || !validateAnswers(session.answers).valid) {
      setView('main');
      return;
    }
    const next: PersistedSession = {
      ...session,
      step: 'result',
      updatedAt: new Date().toISOString()
    };
    persistAndSet(next);
    setView('result');
  };

  const handleClearRecord = () => {
    clearSession();
    setSession(null);
    setEditingFromReview(false);
    setView('main');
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
    setView('review');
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
    setView('test');
  };

  return (
    <div className="app-root">
      <a href="#main-content" className="skip-link">
        본문으로 바로가기
      </a>

      {view === 'main' && (
        <Main
          session={session}
          onNavigate={navigateTo}
          onGoResultDirect={handleViewResult}
        />
      )}

      {view === 'sharing' && (
        <Sharing session={session} onGoMain={() => navigateTo('main')} />
      )}

      {view === 'balance' && <BalancePage onGoMain={() => navigateTo('main')} />}
      {view === 'values' && <ValuesPage onGoMain={() => navigateTo('main')} />}
      {view === 'manual' && <ManualPage onGoMain={() => navigateTo('main')} />}
      {view === 'happiness' && <HappinessPage onGoMain={() => navigateTo('main')} />}
      {view === 'cards' && <CardsPage onGoMain={() => navigateTo('main')} />}

      {view === 'home' && ENNEAGRAM_ENABLED && (
        <Home
          session={session}
          storageAvailable={storageAvailable}
          corruptedNotice={corruptedNotice}
          onGoMain={() => navigateTo('main')}
          onStartNew={handleStartNew}
          onResume={handleResume}
          onViewResult={handleViewResult}
          onClearRecord={handleClearRecord}
        />
      )}

      {view === 'test' && ENNEAGRAM_ENABLED && session && (
        <Test
          order={session.order}
          questionMap={QUESTION_MAP}
          currentIndex={session.currentIndex}
          answers={session.answers}
          editingFromReview={editingFromReview}
          onGoMain={() => navigateTo('main')}
          onAnswer={handleAnswer}
          onMoveIndex={handleMoveIndex}
          onFinishToReview={handleFinishToReview}
          onExitHome={() => navigateTo('home')}
        />
      )}

      {view === 'review' && ENNEAGRAM_ENABLED && session && (
        <Review
          order={session.order}
          questionMap={QUESTION_MAP}
          answers={session.answers}
          onGoMain={() => navigateTo('main')}
          onEditQuestion={handleEditFromReview}
          onGoToResult={handleViewResult}
          onGoHome={() => navigateTo('home')}
        />
      )}

      {view === 'result' &&
        ENNEAGRAM_ENABLED &&
        session &&
        validateAnswers(session.answers).valid && (
          <Result
            answers={session.answers}
            order={session.order}
            activeSeconds={session.activeSeconds}
            onGoMain={() => navigateTo('main')}
            onGoSharing={() => navigateTo('sharing')}
            onRestartNew={handleStartNew}
            onClearRecord={handleClearRecord}
          />
        )}
    </div>
  );
};
