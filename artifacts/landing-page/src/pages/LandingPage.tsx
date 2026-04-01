import { useState, useRef, useEffect } from "react";

function ProgressBar({ step }: { step: number }) {
  if (step === 5) return null;
  const pct = step === 1 ? 25 : step === 2 ? 50 : step === 3 ? 75 : 100;
  return (
    <div className="mb-6">
      <div className="flex justify-between text-xs text-gray-400 mb-1">
        <span>진행률</span>
        <span>{pct}%</span>
      </div>
      <div className="w-full bg-gray-100 rounded-full h-2">
        <div
          className="h-2 rounded-full transition-all duration-500"
          style={{
            width: `${pct}%`,
            background: "linear-gradient(90deg, #2563EB, #60A5FA)",
          }}
        />
      </div>
    </div>
  );
}

function SelectButton({
  label,
  selected,
  onClick,
}: {
  label: string;
  selected: boolean;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`w-full px-4 py-4 rounded-xl border-2 text-left text-sm font-medium transition-all duration-200 cursor-pointer ${
        selected
          ? "border-blue-500 bg-blue-50 text-blue-700"
          : "border-gray-200 bg-gray-50 text-gray-700 hover:border-blue-300 hover:bg-blue-50/40"
      }`}
    >
      {label}
    </button>
  );
}

function PrivacyModal({ onClose }: { onClose: () => void }) {
  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center"
      style={{ background: "rgba(0,0,0,0.55)" }}
      onClick={onClose}
    >
      <div
        className="bg-white rounded-2xl shadow-2xl w-full max-w-md mx-4 p-6"
        onClick={(e) => e.stopPropagation()}
      >
        <h3 className="text-lg font-bold text-gray-900 mb-4">개인정보처리방침 동의</h3>
        <div className="overflow-y-auto max-h-64 text-sm text-gray-600 leading-relaxed border border-gray-100 rounded-lg p-4 bg-gray-50 space-y-3">
          <p>
            법무법인 나란(이하 '회사')은(는) 고객님의 개인정보를 중요시하며, 관련 법률을 준수하고 있습니다.
          </p>
          <p>
            <strong>1. 수집하는 개인정보 항목:</strong> 이름, 연락처, 채무금액, 상담분야, 직업상태
          </p>
          <p>
            <strong>2. 개인정보의 수집 및 이용목적:</strong> 무료 상담 진행, 지원 자격 확인, 예상 탕감액 안내
          </p>
          <p>
            <strong>3. 개인정보의 보유 및 이용기간:</strong> 상담 종료 후 6개월
          </p>
          <p>
            <strong>4. 제3자 제공 및 위탁:</strong> 법무법인 나란 제휴 마케팅 담당자
          </p>
          <p>
            <strong>5. 이용자의 권리와 그 행사방법:</strong> 삭제 요청 시 지체 없이 파기
          </p>
        </div>
        <button
          type="button"
          onClick={onClose}
          className="mt-5 w-full py-3 bg-gray-900 text-white rounded-xl font-semibold text-sm hover:bg-gray-700 transition-colors"
        >
          닫기
        </button>
      </div>
    </div>
  );
}

export default function LandingPage() {
  const [step, setStep] = useState(1);
  const [debtAmount, setDebtAmount] = useState("");
  const [consultType, setConsultType] = useState("");
  const [name, setName] = useState("");
  const [phone1, setPhone1] = useState("");
  const [phone2, setPhone2] = useState("");
  const [safeNumber, setSafeNumber] = useState(false);
  const [privacyAgree, setPrivacyAgree] = useState(false);
  const [jobStatus, setJobStatus] = useState("");
  const [showModal, setShowModal] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});

  const phone2Ref = useRef<HTMLInputElement>(null);
  const phone3Ref = useRef<HTMLInputElement>(null);

  const fullPhone = `010-${phone1}-${phone2}`;

  useEffect(() => {
    if (window.location.search) {
      window.history.replaceState({}, document.title, window.location.pathname);
    }
  }, []);

  useEffect(() => {
    if (step !== 5) return;
    const timer = setTimeout(() => {
      setStep(1);
      setDebtAmount("");
      setConsultType("");
      setName("");
      setPhone1("");
      setPhone2("");
      setSafeNumber(false);
      setPrivacyAgree(false);
      setJobStatus("");
      setErrors({});
    }, 5000);
    return () => clearTimeout(timer);
  }, [step]);

  const goStep2 = () => {
    if (!debtAmount) {
      setErrors({ debtAmount: "채무금액을 선택해주세요." });
      return;
    }
    setErrors({});
    setStep(2);
  };

  const goStep3 = () => {
    if (!consultType) {
      setErrors({ consultType: "상담분야를 선택해주세요." });
      return;
    }
    setErrors({});
    setStep(3);
  };

  const goBack = () => setStep((s) => Math.max(1, s - 1));

  const goStep4 = () => {
    const errs: Record<string, string> = {};
    if (!name.trim()) errs.name = "성함을 입력해주세요.";
    if (phone1.length !== 4 || phone2.length !== 4)
      errs.phone = "연락처를 올바르게 입력해주세요.";
    if (!privacyAgree) errs.privacy = "개인정보처리방침에 동의해주세요.";
    if (Object.keys(errs).length > 0) {
      setErrors(errs);
      return;
    }
    setErrors({});
    setStep(4);
  };

  const handleSubmit = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!jobStatus || jobStatus === "무직자") return;
    setIsSubmitting(true);

    const formData = new URLSearchParams();
    formData.append("form-name", "consult_form");
    formData.append("채무금액", debtAmount);
    formData.append("상담분야", consultType);
    formData.append("이름", name);
    formData.append("연락처", safeNumber ? `안심번호 사용 (${fullPhone})` : fullPhone);
    formData.append("직업상태", jobStatus);

    try {
      await fetch("/", {
        method: "POST",
        headers: { "Content-Type": "application/x-www-form-urlencoded" },
        body: formData.toString(),
      });
    } catch {
    }

    setIsSubmitting(false);
    setStep(5);
  };

  return (
    <div className="min-h-screen flex flex-col md:flex-row font-pretendard">
      {showModal && <PrivacyModal onClose={() => setShowModal(false)} />}

      <div className="relative flex-1 min-h-[340px] md:min-h-screen flex flex-col overflow-hidden">
        <div className="absolute inset-0 flex">
          <img
            src="/lawyer-male.jpg"
            alt="변호사"
            className="w-1/2 h-full object-cover object-top"
          />
          <img
            src="/lawyer-female.jpg"
            alt="변호사"
            className="w-1/2 h-full object-cover object-top"
          />
        </div>
        <div className="absolute inset-0" style={{ background: "rgba(5,10,25,0.68)" }} />

        <div className="relative z-10 flex flex-col justify-end md:justify-between flex-1">
          {/* 로고 — absolute로 최상단 고정, 컨테이너 높이 충분히 확보 */}
          <div style={{
            position: "absolute", top: 0, left: 0,
            overflow: "hidden",
            width: "clamp(200px, 25vw, 360px)",
            height: "clamp(70px, 8vw, 95px)",
          }}>
            <img
              src="/logo-naran.png"
              alt="법무법인 나란"
              style={{
                filter: "brightness(0) invert(1)",
                width: "clamp(200px, 25vw, 360px)",
                marginTop: "clamp(-115px, -14.8vw, -213px)",
                marginLeft: "clamp(-18px, -2.2vw, -32px)",
              }}
            />
          </div>

          {/* 데스크탑용 justify-between 기준점 */}
          <div className="hidden md:block" />

          {/* 카피 */}
          <div className="flex flex-col gap-1.5 md:gap-4 px-4 md:px-8 pb-2 md:pb-0 md:py-0">
            <p className="text-white text-xs md:text-base font-bold tracking-wide">
              상담 비용 무료! &nbsp;완전 비공개 최단기일 접수
            </p>
            <p className="text-white text-base md:text-3xl font-extrabold leading-snug">
              별도의 비용 없이<br />무방문 간단 상담으로<br />하루라도 빠르게
            </p>
            <p className="text-blue-400 text-base md:text-3xl font-extrabold leading-snug">
              수천만원의 빚과 이자에서<br />벗어나세요
            </p>
          </div>

          {/* 주의사항 — 하단 (모바일 숨김) */}
          <div className="hidden md:block space-y-1 px-4 md:px-8 pb-4 md:pb-6">
            <p className="text-white/50 text-xs">• 채무보다 재산이 많으면 신청이 불가합니다.</p>
            <p className="text-white/50 text-xs">• 채무금 1,000만원 미만은 상담이 불가합니다.</p>
            <p className="text-white/50 text-xs">• 면책 후 5년이 지나지 않았다면 신청이 불가합니다.</p>
          </div>
        </div>
      </div>

      <div className="flex-1 bg-white flex flex-col">
        <div className="flex flex-col p-6 md:p-10 max-w-md w-full mx-auto">
          <ProgressBar step={step} />

          <form
            name="consult_form"
            method="POST"
            data-netlify="true"
            className="hidden"
          >
            <input type="hidden" name="채무금액" />
            <input type="hidden" name="상담분야" />
            <input type="hidden" name="이름" />
            <input type="hidden" name="연락처" />
            <input type="hidden" name="직업상태" />
          </form>

          <div className={`transition-all duration-300 ${step === 1 ? "block" : "hidden"}`}>
            <h2 className="text-xl md:text-2xl font-bold text-gray-900 mb-5">채무금액을 선택해주세요</h2>
            <div className="space-y-3">
              {["5,000만원 미만", "5,000만원 이상", "1억원 이상"].map((v) => (
                <SelectButton
                  key={v}
                  label={v}
                  selected={debtAmount === v}
                  onClick={() => setDebtAmount(v)}
                />
              ))}
            </div>
            {errors.debtAmount && (
              <p className="text-red-500 text-sm mt-2">{errors.debtAmount}</p>
            )}
            <button
              type="button"
              onClick={goStep2}
              className="mt-5 w-full py-4 bg-gray-900 text-white rounded-xl font-bold text-sm hover:bg-gray-700 transition-colors"
            >
              다음
            </button>
          </div>

          <div className={`transition-all duration-300 ${step === 2 ? "block" : "hidden"}`}>
            <h2 className="text-xl md:text-2xl font-bold text-gray-900 mb-5">상담분야를 선택해주세요</h2>
            <div className="space-y-3">
              {["개인회생", "개인파산"].map((v) => (
                <SelectButton
                  key={v}
                  label={v}
                  selected={consultType === v}
                  onClick={() => setConsultType(v)}
                />
              ))}
            </div>
            {errors.consultType && (
              <p className="text-red-500 text-sm mt-2">{errors.consultType}</p>
            )}
            <div className="flex gap-3 mt-5">
              <button
                type="button"
                onClick={goBack}
                className="w-1/3 py-4 border border-gray-300 text-gray-600 rounded-xl font-bold text-sm hover:bg-gray-50 transition-colors"
              >
                이전
              </button>
              <button
                type="button"
                onClick={goStep3}
                className="flex-1 py-4 bg-gray-900 text-white rounded-xl font-bold text-sm hover:bg-gray-700 transition-colors"
              >
                다음
              </button>
            </div>
          </div>

          <div className={`transition-all duration-300 ${step === 3 ? "block" : "hidden"}`}>
            <h2 className="text-xl md:text-2xl font-bold text-gray-900 mb-2">실시간으로 탕감 금액을 안내드립니다</h2>
            <p className="text-gray-500 text-sm mb-4">정확한 정보를 입력해주시면 빠르게 안내드립니다.</p>

            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">성함</label>
                <input
                  type="text"
                  name="이름"
                  placeholder="성함을 입력해주세요"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full border border-gray-200 rounded-xl px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-blue-400"
                />
                {errors.name && <p className="text-red-500 text-xs mt-1">{errors.name}</p>}
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">연락처</label>
                <div className="flex items-center gap-1.5 w-full overflow-hidden">
                  <span className="shrink-0 text-sm font-semibold text-gray-600 bg-gray-100 px-2.5 py-3 rounded-xl border border-gray-200">010</span>
                  <span className="shrink-0 text-gray-400 text-sm">-</span>
                  <input
                    type="tel"
                    maxLength={4}
                    placeholder="0000"
                    value={phone1}
                    ref={phone2Ref}
                    onChange={(e) => {
                      const v = e.target.value.replace(/\D/g, "");
                      setPhone1(v);
                      if (v.length === 4) phone3Ref.current?.focus();
                    }}
                    className="min-w-0 flex-1 border border-gray-200 rounded-xl px-2 py-3 text-sm text-center focus:outline-none focus:ring-2 focus:ring-blue-400"
                  />
                  <span className="shrink-0 text-gray-400 text-sm">-</span>
                  <input
                    type="tel"
                    maxLength={4}
                    placeholder="0000"
                    value={phone2}
                    ref={phone3Ref}
                    onChange={(e) => {
                      const v = e.target.value.replace(/\D/g, "");
                      setPhone2(v);
                    }}
                    className="min-w-0 flex-1 border border-gray-200 rounded-xl px-2 py-3 text-sm text-center focus:outline-none focus:ring-2 focus:ring-blue-400"
                  />
                </div>
                <div className="flex items-center gap-2 mt-2">
                  <input
                    type="checkbox"
                    id="safeNumber"
                    checked={safeNumber}
                    onChange={(e) => setSafeNumber(e.target.checked)}
                    className="accent-blue-500"
                  />
                  <label htmlFor="safeNumber" className="text-sm text-gray-600">안심번호 사용</label>
                </div>
                {errors.phone && <p className="text-red-500 text-xs mt-1">{errors.phone}</p>}
              </div>

              <div className="flex items-center gap-2">
                <input
                  type="checkbox"
                  id="privacy"
                  checked={privacyAgree}
                  onChange={(e) => setPrivacyAgree(e.target.checked)}
                  className="accent-blue-500"
                />
                <label htmlFor="privacy" className="text-sm text-gray-600">
                  (필수) 개인정보처리방침 동의
                </label>
                <button
                  type="button"
                  onClick={() => setShowModal(true)}
                  className="text-blue-500 text-sm font-medium underline underline-offset-2 hover:text-blue-700 transition-colors"
                >
                  [보기]
                </button>
              </div>
              {errors.privacy && <p className="text-red-500 text-xs">{errors.privacy}</p>}
            </div>

            <div className="flex gap-3 mt-5">
              <button
                type="button"
                onClick={goBack}
                className="w-1/3 py-4 border border-gray-300 text-gray-600 rounded-xl font-bold text-sm hover:bg-gray-50 transition-colors"
              >
                이전
              </button>
              <button
                type="button"
                onClick={goStep4}
                className="flex-1 py-4 bg-gray-900 text-white rounded-xl font-bold text-sm hover:bg-gray-700 transition-colors"
              >
                다음
              </button>
            </div>
          </div>

          <div className={`transition-all duration-300 ${step === 4 ? "block" : "hidden"}`}>
            <h2 className="text-xl md:text-2xl font-bold text-gray-900 mb-5">현재 직업 상태를 선택해주세요</h2>
            <div className="space-y-3">
              {["직장인", "사업자", "무직자"].map((v) => (
                <SelectButton
                  key={v}
                  label={v}
                  selected={jobStatus === v}
                  onClick={() => setJobStatus(v)}
                />
              ))}
            </div>
            {jobStatus === "무직자" && (
              <p className="text-red-500 text-sm mt-3 font-medium">
                죄송합니다. 현재 무직자는 신청이 불가합니다.
              </p>
            )}
            <div className="flex gap-3 mt-5">
              <button
                type="button"
                onClick={goBack}
                className="w-1/3 py-4 border border-gray-300 text-gray-600 rounded-xl font-bold text-sm hover:bg-gray-50 transition-colors"
              >
                이전
              </button>
              <button
                type="button"
                onClick={handleSubmit}
                disabled={!jobStatus || jobStatus === "무직자" || isSubmitting}
                className="flex-1 py-4 bg-gray-900 text-white rounded-xl font-bold text-sm hover:bg-gray-700 transition-colors disabled:opacity-40 disabled:cursor-not-allowed"
              >
                {isSubmitting ? "제출 중..." : "신청하기"}
              </button>
            </div>
          </div>

          <div className={`py-12 text-center transition-all duration-300 ${step === 5 ? "block" : "hidden"}`}>
            <div className="text-center space-y-4">
              <h2 className="text-2xl md:text-3xl font-extrabold text-gray-900">접수되었습니다.</h2>
              <p className="text-gray-500 text-base">담당자가 확인 후 신속하게 연락드리겠습니다.</p>
              <p className="text-gray-300 text-xs mt-6">잠시 후 처음 화면으로 돌아갑니다...</p>
            </div>
          </div>
        </div>

        <footer className="px-6 md:px-10 pb-4 pt-2">
          <p className="text-xs text-gray-400 text-center">
            업체명: 법무법인 나란
          </p>
        </footer>
      </div>
    </div>
  );
}
