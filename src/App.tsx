import React, { useEffect, useMemo, useRef, useState } from 'react';
import { QUESTIONS, TEST_VERSION, validateAnswers } from './lib/score';
import { createStratifiedOrder } from './lib/shuffle';
import { clearSession, loadSession, saveSession } from './lib/storage';
import { ENNEAGRAM_ENABLED } from './lib/featureFlags';
import {
  parseHashWithMeta,
  resolveAllowedRoute,
  routeToHash,
  type RouteView,
  type TalkPresetMode
} from './lib/router';
import type { PersistedSession, ScoreValue } from './lib/types';
import { Main } from './pages/Main';
import { Home } from './pages/Home';
import { Test } from './pages/Test';
import { Review } from './pages/Review';
import { Result } from './pages/Result';
import { Sharing } from './pages/Sharing';
import { EnneagramGuide } from './pages/EnneagramGuide';
import { TalkPage } from './features/activities/talk/TalkPage';
import { LikelyPage } from './features/activities/likely/LikelyPage';
import { BiblePage } from './features/activities/bible/BiblePage';
import { ManualPage } from './features/activities/manual/ManualPage';
import { PortfolioPage } from './features/activities/portfolio/PortfolioPage';

const QUESTION_MAP = new Map(QUESTIONS.map((q) => [q.id, q]));

function toTalkModeFilter(preset?: TalkPresetMode): 'all' | 'balance' | 'cards' {
  if (preset === 'balance' || preset === 'cards') return preset;
  return 'all';
}

export const App: React.FC = () => {
  const initialRead = useMemo(() => loadSession(), []);
  const initialHashMeta = useMemo(() => parseHashWithMeta(window.location.hash), []);

  const [session, setSession] = useState<PersistedSession | null>(initialRead.session);
  const [storageAvailable] = useState<boolean>(initialRead.storageAvailable);
  const [corruptedNotice, setCorruptedNotice] = useState<boolean>(
    initialRead.corruptedOrOutdated
  );
  const [editingFromReview, setEditingFromReview] = useState<boolean>(false);
  const [talkPreset, setTalkPreset] = useState<'all' | 'balance' | 'cards'>(
    toTalkModeFilter(initialHashMeta?.talkPreset)
  );
  const [talkOpenSetup, setTalkOpenSetup] = useState<boolean>(false);

  const [view, setView] = useState<RouteView>(() => {
    const requested = initialHashMeta?.view ?? 'main';
    return resolveAllowedRoute(requested, initialRead.session, ENNEAGRAM_ENABLED);
  });

  const sessionRef = useRef<PersistedSession | null>(session);
  sessionRef.current = session;
  const replaceHashNextRef = useRef<boolean>(Boolean(initialHashMeta?.legacyRedirected));

  useEffect(() => {
    const targetHash = routeToHash(view);
    if (window.location.hash !== targetHash && window.location.hash !== '#main-content') {
      if (replaceHashNextRef.current) {
        // 구 경로(#/balance, #/cards, #/values, #/happiness) 정규화 시 뒤로가기 루프 방지
        window.history.replaceState(null, '', targetHash);
      } else {
        window.location.hash = targetHash;
      }
    }
    replaceHashNextRef.current = false;
    window.scrollTo({ top: 0, behavior: 'auto' });
  }, [view]);

  useEffect(() => {
    const onHashChange = () => {
      const parsed = parseHashWithMeta(window.location.hash);
      if (parsed === null) {
        // #main-content 등 접근성 앵커 이동 시 라우트 유지
        return;
      }
      if (parsed.view === 'talk') {
        setTalkPreset(toTalkModeFilter(parsed.talkPreset));
        setTalkOpenSetup(false);
      }
      const allowed = resolveAllowedRoute(parsed.view, sessionRef.current, ENNEAGRAM_ENABLED);
      if (parsed.legacyRedirected) {
        window.history.replaceState(null, '', routeToHash(allowed));
      }
      replaceHashNextRef.current = parsed.legacyRedirected;
      setView(allowed);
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
    if (target === 'talk') {
      setTalkPreset('all');
    } else {
      setTalkOpenSetup(false);
    }
    replaceHashNextRef.current = false;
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

      {view === 'talk' && (
        <TalkPage
          initialPresetMode={talkPreset}
          openInSetup={talkOpenSetup}
          onGoMain={() => navigateTo('main')}
          onOpenLikely={() => navigateTo('likely')}
          onOpenBible={() => navigateTo('bible')}
          onGoNext={() => navigateTo(ENNEAGRAM_ENABLED ? 'home' : 'manual')}
          nextProgramLabel={ENNEAGRAM_ENABLED ? '02 에니어그램' : '03 나의 사용설명서'}
        />
      )}

      {view === 'likely' && (
        <LikelyPage
          onGoMain={() => navigateTo('main')}
          onGoTalk={() => {
            setTalkOpenSetup(true);
            navigateTo('talk');
          }}
          onGoNext={() => navigateTo(ENNEAGRAM_ENABLED ? 'home' : 'manual')}
          nextProgramLabel={ENNEAGRAM_ENABLED ? '02 에니어그램' : '03 나의 사용설명서'}
        />
      )}

      {view === 'bible' && (
        <BiblePage
          onGoMain={() => navigateTo('main')}
          onGoTalk={() => {
            setTalkOpenSetup(true);
            navigateTo('talk');
          }}
          onGoNext={() => navigateTo(ENNEAGRAM_ENABLED ? 'home' : 'manual')}
          nextProgramLabel={ENNEAGRAM_ENABLED ? '02 에니어그램' : '03 나의 사용설명서'}
        />
      )}

      {view === 'manual' && (
        <ManualPage
          onGoMain={() => navigateTo('main')}
          onGoNext={() => navigateTo('portfolio')}
          nextProgramLabel="04 나의 인생 포트폴리오"
        />
      )}

      {view === 'portfolio' && (
        <PortfolioPage
          onGoMain={() => navigateTo('main')}
          onGoNext={() => navigateTo('sharing')}
          nextProgramLabel="05 송구영신 나눔"
        />
      )}

      {view === 'sharing' && (
        <Sharing
          onGoMain={() => navigateTo('main')}
          onGoEnneagramGuide={() => navigateTo('enneagram-guide')}
        />
      )}

      {view === 'enneagram-guide' && ENNEAGRAM_ENABLED && (
        <EnneagramGuide
          session={session}
          onGoMain={() => navigateTo('main')}
          onGoTest={() => navigateTo('home')}
        />
      )}

      {view === 'home' && ENNEAGRAM_ENABLED && (
        <Home
          session={session}
          storageAvailable={storageAvailable}
          corruptedNotice={corruptedNotice}
          onGoMain={() => navigateTo('main')}
          onGoNext={() => navigateTo('manual')}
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
            onGoSharing={() => navigateTo('enneagram-guide')}
            onRestartNew={handleStartNew}
            onClearRecord={handleClearRecord}
          />
        )}
    </div>
  );
};
