"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import { QUESTIONS, getResult } from "./data";

const LETTERS = ["A", "B", "C"];
const NEXT_DELAY = 350; // 선택 강조 후 다음 문항으로 넘어가는 시간(ms)
const LOADING_TIME = 1600;

export default function Home() {
  const [stage, setStage] = useState("intro"); // intro | quiz | loading | result
  const [step, setStep] = useState(0);
  const [answers, setAnswers] = useState([]);
  const [locked, setLocked] = useState(false);
  const [toast, setToast] = useState("");
  const timer = useRef(null);

  useEffect(() => () => clearTimeout(timer.current), []);

  const start = () => {
    setAnswers([]);
    setStep(0);
    setStage("quiz");
  };

  const choose = (idx) => {
    if (locked) return;
    const next = [...answers];
    next[step] = idx;
    setAnswers(next);
    setLocked(true);
    timer.current = setTimeout(() => {
      setLocked(false);
      if (step < QUESTIONS.length - 1) {
        setStep(step + 1);
      } else {
        setStage("loading");
        timer.current = setTimeout(() => setStage("result"), LOADING_TIME);
      }
    }, NEXT_DELAY);
  };

  const back = () => {
    if (locked) return;
    if (step === 0) setStage("intro");
    else setStep(step - 1);
  };

  const total = answers.reduce((sum, a, i) => sum + QUESTIONS[i].options[a].score, 0);
  const result = getResult(total);

  const showToast = (msg) => {
    setToast(msg);
    setTimeout(() => setToast(""), 1800);
  };

  const share = async () => {
    const url = window.location.origin + window.location.pathname;
    const text = `이지수의 마음뺏기 결과: "${result.nick}" (${result.level}단계)! 너도 해봐`;
    try {
      if (navigator.share) {
        await navigator.share({ title: "이지수의 마음뺏기 테스트", text, url });
      } else {
        await navigator.clipboard.writeText(`${text}\n${url}`);
        showToast("링크가 복사됐어요!");
      }
    } catch {
      /* 공유 취소 */
    }
  };

  return (
    <main className="stage">
      <div className="phone">
        {stage === "intro" && <Intro onStart={start} />}

        {stage === "quiz" && (
          <Question
            key={step}
            step={step}
            selected={answers[step]}
            onChoose={choose}
            onBack={back}
          />
        )}

        {stage === "loading" && <Loading />}

        {stage === "result" && (
          <Result result={result} total={total} onShare={share} onRetry={start} />
        )}

        {toast && <div className="toast">{toast}</div>}
      </div>
    </main>
  );
}

function Intro({ onStart }) {
  return (
    <section className="screen intro fade">
      <span className="chip">이지수의 마음뺏기 테스트</span>
      <h1 className="intro-title">
        나는 이지수의
        <br />
        마음을 뺏을 수 있을까?
      </h1>
      <p className="intro-desc">
        이지수가 겪는 10가지 상황,
        <br />그 순간 나는 어떻게 행동할까?
        <br />
        당신의 선택으로 이지수의 진짜 마음을 알아보세요.
      </p>
      <div className="character">
        <span className="glow" style={{ background: "#E6F4FD" }} />
        <Image src="/images/intro.png" alt="고개를 갸웃하는 이지수" width={260} height={260} priority />
      </div>
      <div className="meta">
        <span>10문항</span>
        <span>약 1분</span>
        <span>결과 5단계</span>
      </div>
      <div className="spacer" />
      <button className="btn primary" onClick={onStart}>
        테스트 시작하기
      </button>
    </section>
  );
}

function Question({ step, selected, onChoose, onBack }) {
  const q = QUESTIONS[step];
  const n = step + 1;
  return (
    <section className="screen quiz fade">
      <div className="topbar">
        <button className="back" onClick={onBack} aria-label="이전">
          ‹ 이전
        </button>
        <span className="count">
          {n} / {QUESTIONS.length}
        </span>
        <span className="back-placeholder" />
      </div>
      <div className="progress">
        <div className="bar" style={{ width: `${(n / QUESTIONS.length) * 100}%` }} />
      </div>

      <p className="situation-label">SITUATION {String(n).padStart(2, "0")}</p>
      <div className="situation">{q.situation}</div>

      <h2 className="ask">이때 나는?</h2>
      <div className="options">
        {q.options.map((o, i) => (
          <button
            key={i}
            className={`option ${selected === i ? "selected" : ""}`}
            onClick={() => onChoose(i)}
          >
            <span className="letter">{LETTERS[i]}</span>
            <span className="label">{o.text}</span>
          </button>
        ))}
      </div>
    </section>
  );
}

function Loading() {
  return (
    <section className="screen loading fade">
      <div className="hearts">
        <span>♥</span>
        <span>♥</span>
        <span>♥</span>
      </div>
      <p>이지수의 마음을 분석 중...</p>
    </section>
  );
}

function Result({ result, total, onShare, onRetry }) {
  const { level, nick, title, desc, range, glow, accent } = result;
  return (
    <section className="screen result fade">
      <p className="result-caption">이지수의 마음뺏기 테스트 결과</p>
      <div className="level-row">
        <span className="level-chip">{level}단계</span>
        <span className="hearts-gauge" style={{ color: accent }}>
          {"♥".repeat(level)}
          {"♡".repeat(5 - level)}
        </span>
      </div>
      <div className="character result-char">
        <span className="glow" style={{ background: glow }} />
        <Image
          src={`/images/level${level}.png`}
          alt={`${level}단계 이지수`}
          width={270}
          height={270}
          priority
        />
      </div>
      <span className="nick" style={{ color: accent, borderColor: accent }}>
        {nick}
      </span>
      <div className="bubble">{title}</div>
      <p className="result-desc">{desc}</p>
      <div className="score">
        <b>내 점수 {total}점</b> · 구간 {range}
      </div>
      <div className="spacer" />
      <div className="actions">
        <button className="btn primary" onClick={onShare}>
          결과 공유하기
        </button>
        <button className="btn secondary" onClick={onRetry}>
          테스트 다시 하기
        </button>
      </div>
    </section>
  );
}
