"use client";

import { useEffect, useState, use, useRef } from "react";
import {
  Stack,
  Box,
  Typography,
  Container,
  Button,
  IconButton,
  Link,
  Alert,
} from "@mui/material";
import CloseIcon from "@mui/icons-material/Close";
import ArrowBackIcon from "@mui/icons-material/ArrowBack";
import ArrowForwardIcon from "@mui/icons-material/ArrowForward";
import ReviewQuestion from "@/components/review/Question";
import { Answer, Question } from "@/types/review_qa";
import { useRouter } from "next/navigation";
import { reviewQuestions } from "@/lib/reviewQuestions";
import { submitReview } from "@/lib/api";
import { scrollToTop } from "@/lib/utils";
import { supabase } from "@/lib/supabaseClient";
import AuthForm from "@/components/common/AuthForm";
import { Session } from "@supabase/supabase-js";
import { isValidEmail } from "@/lib/emailValidation";
import ScreenReaderAnnouncement from "@/components/common/ScreenReaderAnnouncement";

interface ReviewPageProps {
  params: Promise<{ slug?: string[] }>;
}

const STEPS = ["Step 1", "Step 2", "Step 3", "Step 4"];

const isQuestionVisible = (question: Question, currentAnswers: Answer) => {
  if (question.conditionalOnAny && question.conditionalOnAny.length > 0) {
    return question.conditionalOnAny.some(
      (parentId) => currentAnswers[parentId] === "yes",
    );
  }

  const parentQuestion = reviewQuestions.find(
    (q) =>
      q.type === "yes-no" &&
      q.conditional &&
      q.followUpQuestionId === question.id,
  );
  if (parentQuestion) {
    return currentAnswers[parentQuestion.id] === "yes";
  }

  return true;
};

const isAnswerEmpty = (answer: Answer[string]) =>
  answer === undefined ||
  answer === null ||
  answer === "" ||
  (Array.isArray(answer) && answer.length === 0);

function ReviewPage({ params }: ReviewPageProps) {
  // Authentication / Supabase session state
  const [session, setSession] = useState<Session | null>(null);
  const [loading, setLoading] = useState(true);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [isLoggingIn, setIsLoggingIn] = useState(false);
  const [authError, setAuthError] = useState("");
  const [authAnnouncement, setAuthAnnouncement] = useState("");

  const resolvedParams = use(params);
  const schoolSlug = resolvedParams.slug?.[0];
  const router = useRouter();
  const [announcement, setAnnouncement] = useState<string>("");
  const [errorAnnouncement, setErrorAnnouncement] = useState<string>("");
  const [error, setError] = useState<string>("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const submitLockRef = useRef(false);

  const [answers, setAnswers] = useState<Answer>(() => {
    const initialAnswers: Answer = {};
    const schoolQuestion = reviewQuestions.find(
      (q) => q.type === "school-select",
    );
    if (schoolSlug && schoolQuestion) {
      initialAnswers[schoolQuestion.id] = schoolSlug;
    }
    return initialAnswers;
  });

  // Step management
  const [currentStep, setCurrentStep] = useState(0);
  const [validationErrors, setValidationErrors] = useState<
    Record<string, string>
  >({});

  // Check Supabase session and subscribe to auth state changes
  useEffect(() => {
    supabase.auth.getSession().then(({ data: { session } }) => {
      setSession(session);
      setLoading(false);
    });

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      setSession(session);
      if (session) setLoading(false);
    });

    return () => subscription.unsubscribe();
  }, []);

  // Move keyboard focus to "Step X of 4" heading on step change
  const stepHeadingRef = useRef<HTMLHeadingElement>(null);
  const previousStep = useRef(currentStep);
  useEffect(() => {
    if (previousStep.current !== currentStep) {
      stepHeadingRef.current?.focus();
      previousStep.current = currentStep;
    }
  }, [currentStep]);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isLoggingIn) return;
    setAuthError("");
    setAuthAnnouncement("");

    if (!isValidEmail(email)) {
      setAuthError(
        "Please enter a valid email address (e.g., name@address.com)",
      );
      return;
    }

    setIsLoggingIn(true);
    setAuthAnnouncement("Authenticating, please wait...");

    const { error: signInError } = await supabase.auth.signInWithPassword({
      email,
      password,
    });

    if (signInError) {
      if (signInError.message === "Invalid login credentials") {
        const { error: signUpError } = await supabase.auth.signUp({
          email,
          password,
        });
        if (signUpError) {
          setAuthError(signUpError.message);
        } else {
          setAuthAnnouncement("Account created successfully. Logging you in.");
        }
      } else {
        setAuthError(signInError.message);
      }
    } else {
      setAuthAnnouncement(
        "Logged in successfully. The survey form is now available!",
      );
    }
    setIsLoggingIn(false);
  };

  const announceErrors = (errors: Record<string, string>) => {
    const names = reviewQuestions
      .filter((q) => errors[q.id])
      .map((q) => q.question);
    const count = names.length;
    const message =
      count === 1
        ? `Please answer 1 required question before continuing: ${names[0]}`
        : `Please answer ${count} required questions before continuing: ${names.join(" ")}`;
    setErrorAnnouncement("");
    setTimeout(() => setErrorAnnouncement(message), 400);
  };

  const focusQuestion = (questionId: string) => {
    const container = document.getElementById(`${questionId}-question`);
    if (!container) return;
    const target = container.querySelector<HTMLElement>(
      'input:not([type="hidden"]):not([aria-hidden="true"]):not([tabindex="-1"]), textarea, [role="combobox"], [role="radio"]',
    );
    container.scrollIntoView({ behavior: "smooth", block: "center" });
    (target ?? container).focus({ preventScroll: true });
  };

  const errorQuestions = reviewQuestions.filter((q) => validationErrors[q.id]);

  // Visible questions for current step
  const visibleQuestions = reviewQuestions.filter(
    (question) =>
      question.category === STEPS[currentStep] &&
      isQuestionVisible(question, answers),
  );

  const handleCancel = () => {
    router.back();
  };

  const handleAnswerChange = (
    questionId: string,
    value: string | number | boolean | Date | null | string[],
  ) => {
    setAnswers((prev) => {
      const newAnswers = { ...prev, [questionId]: value };

      // Announce conditional follow-up questions appearing or hiding
      const changedQuestion = reviewQuestions.find((p) => p.id === questionId);
      const legacyFollowUpId =
        changedQuestion?.type === "yes-no" && changedQuestion.conditional
          ? changedQuestion.followUpQuestionId
          : undefined;
      const dependentQuestions = reviewQuestions.filter(
        (q) =>
          q.conditionalOnAny?.includes(questionId) ||
          (legacyFollowUpId !== undefined && q.id === legacyFollowUpId),
      );

      for (const dep of dependentQuestions) {
        const wasVisible = isQuestionVisible(dep, prev);
        const nowVisible = isQuestionVisible(dep, newAnswers);
        if (!wasVisible && nowVisible) {
          setAnnouncement(`Additional question appeared: ${dep.question}`);
        } else if (wasVisible && !nowVisible) {
          // Clear hidden follow-up answer so stale text is not submitted
          delete newAnswers[dep.id];
          setAnnouncement("Follow-up question hidden");
        }
      }

      return newAnswers;
    });

    // Clear inline validation error once the user provides an answer
    if (!isAnswerEmpty(value)) {
      setValidationErrors((prev) => {
        if (!prev[questionId]) return prev;
        const next = { ...prev };
        delete next[questionId];
        return next;
      });
    }
  };

  const validateStep = (stepIndex: number) => {
    const errors: Record<string, string> = {};
    const stepQuestions = reviewQuestions.filter(
      (q) => q.category === STEPS[stepIndex] && isQuestionVisible(q, answers),
    );

    stepQuestions.forEach((question) => {
      if (question.required && isAnswerEmpty(answers[question.id])) {
        errors[question.id] = "This field is required";
      }
      if (question.id === "attendance_years") {
        const start = answers.attendance_years_start;
        const end = answers.attendance_years_end;
        if (
          typeof start === "number" &&
          typeof end === "number" &&
          end < start
        ) {
          errors[question.id] = "End year cannot be earlier than start year";
        }
      }
    });

    return errors;
  };

  const handleNext = () => {
    const errors = validateStep(currentStep);
    if (Object.keys(errors).length === 0) {
      if (currentStep < STEPS.length - 1) {
        setCurrentStep((prev) => prev + 1);
        setValidationErrors({});
        setErrorAnnouncement("");
        scrollToTop();
      }
    } else {
      setValidationErrors(errors);
      announceErrors(errors);
    }
  };

  const handlePrevious = () => {
    if (currentStep > 0) {
      setCurrentStep((prev) => prev - 1);
      setValidationErrors({});
      scrollToTop();
    }
  };

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    // Pressing Enter on Steps 1–3 should advance/validate the current step, never submit early
    if (currentStep < STEPS.length - 1) {
      handleNext();
      return;
    }

    // Validate all required visible questions across all steps
    for (let stepIdx = 0; stepIdx < STEPS.length; stepIdx++) {
      const stepErrors = validateStep(stepIdx);
      if (Object.keys(stepErrors).length > 0) {
        setCurrentStep(stepIdx);
        setValidationErrors(stepErrors);
        announceErrors(stepErrors);
        scrollToTop();
        return;
      }
    }

    if (submitLockRef.current) return;

    submitLockRef.current = true;
    setIsSubmitting(true);
    setAnnouncement("Submitting review, please wait.");
    setError("");

    try {
      await submitReview(answers);
      router.push("/thank-you");
    } catch (err) {
      const errorMessage =
        err instanceof Error
          ? err.message
          : "Failed to submit review. Please try again.";
      setError(errorMessage);
      console.error("Error submitting review:", err);
      submitLockRef.current = false;
      setIsSubmitting(false);
    }
  };

  // 1. Show loader while checking Supabase session
  if (loading) {
    return (
      <Box sx={{ p: 5, color: "text.primary", textAlign: "center" }}>
        Loading...
      </Box>
    );
  }

  // 2. Require sign-in before filling out the review
  if (!session) {
    return (
      <Stack
        alignItems="center"
        justifyContent="center"
        sx={{ minHeight: "100vh", color: "white", p: 4 }}
      >
        <Container maxWidth="sm" sx={{ textAlign: "center" }}>
          <ScreenReaderAnnouncement message={authAnnouncement} />
          <Typography
            component="h1"
            variant="h3"
            fontWeight="bold"
            color="primary.main"
            sx={{ mb: 2 }}
          >
            Sign in to share your experience.
          </Typography>
          <Typography
            component="p"
            variant="h6"
            color="grayscale.main"
            sx={{ mb: 4, opacity: 0.9 }}
          >
            Your review will be kept anonymous! We only ask for your email to
            prevent spam and ensure authentic reviews.
          </Typography>

          <Box sx={{ display: "flex", justifyContent: "center" }}>
            <AuthForm
              email={email}
              setEmail={setEmail}
              password={password}
              setPassword={setPassword}
              onSubmit={handleLogin}
              loading={isLoggingIn}
              buttonText={
                isLoggingIn ? "Authenticating..." : "Enter the Survey"
              }
            />
          </Box>

          {authError && (
            <Alert severity="error" sx={{ mt: 3 }}>
              {authError}
            </Alert>
          )}

          <Button
            onClick={() => router.back()}
            variant="contained"
            color="secondary"
            sx={{ mt: 4 }}
          >
            ← Back
          </Button>
        </Container>
      </Stack>
    );
  }

  return (
    <Stack
      component="form"
      onSubmit={handleSubmit}
      spacing={2}
      alignItems="center"
      bgcolor="primary.main"
      sx={{ py: 6, overflow: "hidden", width: "100%" }}
    >
      {/* Screen reader announcements for conditional questions */}
      <div
        role="status"
        aria-live="polite"
        aria-atomic="true"
        style={{
          position: "absolute",
          left: "-10000px",
          width: "1px",
          height: "1px",
          overflow: "hidden",
          color: "#000",
          backgroundColor: "#fff",
        }}
      >
        {announcement}
      </div>

      {/* Urgent screen reader message for missing required answers */}
      <div
        id="required-error-message"
        role="alert"
        aria-live="assertive"
        aria-atomic="true"
        style={{
          position: "absolute",
          left: "-10000px",
          width: "1px",
          height: "1px",
          overflow: "hidden",
          color: "#000",
          backgroundColor: "#fff",
        }}
      >
        {errorAnnouncement}
      </div>

      <Container
        maxWidth="lg"
        sx={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          mb: 2,
        }}
      >
        <IconButton
          onClick={handleCancel}
          aria-label="Close and cancel your review"
          sx={{
            color: "white",
            "&:hover": { bgcolor: "rgba(255, 255, 255, 0.1)" },
          }}
        >
          <CloseIcon aria-hidden="true" />
        </IconButton>

        {/* Progress indicator */}
        <Box sx={{ color: "white", textAlign: "center", flex: 1 }}>
          <Typography variant="h4" component="h1">
            Write a Review
          </Typography>
          <Typography
            component="h2"
            ref={stepHeadingRef}
            tabIndex={-1}
            sx={{ mt: 1, fontWeight: 600 }}
          >
            Step {currentStep + 1} of {STEPS.length}
          </Typography>
        </Box>

        <Box sx={{ width: 48 }} />
      </Container>

      {/* Visible error summary */}
      {errorQuestions.length > 0 && (
        <Container maxWidth="lg" disableGutters>
          <Alert
            severity="error"
            role="region"
            aria-labelledby="error-summary-title"
            sx={{
              bgcolor: "white",
              color: "#000",
              border: "3px solid #b3261e",
              borderRadius: 4,
              width: "100%",
            }}
          >
            <Typography
              id="error-summary-title"
              component="h3"
              sx={{ fontWeight: 700, fontSize: "1.125rem", mb: 1 }}
            >
              {errorQuestions.length === 1
                ? "Please answer 1 required question before continuing:"
                : `Please answer ${errorQuestions.length} required questions before continuing:`}
            </Typography>
            <Box component="ul" sx={{ m: 0, pl: 3 }}>
              {errorQuestions.map((q) => (
                <li key={q.id}>
                  <Link
                    component="button"
                    type="button"
                    onClick={() => focusQuestion(q.id)}
                    sx={{
                      fontSize: "1.0625rem",
                      color: "#b3261e",
                      fontWeight: 600,
                      textAlign: "left",
                      textDecorationColor: "#b3261e",
                    }}
                  >
                    {q.question}
                  </Link>
                </li>
              ))}
            </Box>
          </Alert>
        </Container>
      )}

      {/* Pre-survey note */}
      {currentStep === 0 && (
        <Container maxWidth="lg" disableGutters>
          <Alert
            severity="info"
            sx={{
              bgcolor: "white",
              borderRadius: 4,
              alignItems: "flex-start",
              width: "100%",
            }}
          >
            <Typography
              variant="h6"
              component="h3"
              sx={{ fontWeight: 700, mb: 2 }}
            >
              Before you begin
            </Typography>
            <Typography sx={{ mb: 2, fontSize: "1.0625rem", lineHeight: 1.6 }}>
              Thank you for sharing your experience! Honest reviews help future
              students make informed decisions.
            </Typography>
            <Typography
              sx={{ mb: 2.5, fontSize: "1.0625rem", lineHeight: 1.6 }}
            >
              Please use respectful and appropriate language. We welcome open,
              candid feedback, but do not allow harassment, hate speech, or
              personal attacks. Written comments are reviewed before appearing
              publicly.
            </Typography>
            <Typography
              component="h4"
              sx={{
                mb: 2,
                fontSize: "1.0625rem",
                lineHeight: 1.6,
                fontWeight: 600,
              }}
            >
              What information is required?
            </Typography>
            <Typography
              sx={{ mb: 2.5, fontSize: "1.0625rem", lineHeight: 1.6 }}
            >
              We only require your university, your relationship to the
              university, and your three overall star ratings (accessibility,
              safety, and inclusivity). All other questions—including written
              feedback, category ratings, and demographic context—are optional.
            </Typography>
            <Typography
              component="h4"
              sx={{
                mb: 2,
                fontSize: "1.0625rem",
                lineHeight: 1.6,
                fontWeight: 600,
              }}
            >
              How is your information used?
            </Typography>
            <Typography sx={{ mb: 2, fontSize: "1.0625rem", lineHeight: 1.6 }}>
              Your account email is never shown publicly. Your relationship to
              the university, attendance or work years (if provided), star
              ratings, selected topics, and moderator-approved written feedback
              appear publicly on college profile pages to help other students.
              Optional demographic answers you submit (such as age,
              race/ethnicity, first-generation status, accessibility services
              use, disability status, and LGBTQ+ status, plus moderator-approved
              self-described identity text) may also appear publicly with your
              review—you may skip or choose &ldquo;Prefer not to say&rdquo; on
              any demographic question you do not want shared.
            </Typography>
            <Typography sx={{ fontSize: "1.0625rem", lineHeight: 1.6 }}>
              We try to maintain anonymity for responses we share publicly.
              However, we cannot fully protect privacy for personal details you
              include in written responses or self-described fields, so please
              avoid names or personally identifying information.
            </Typography>
          </Alert>
        </Container>
      )}

      {/* Render visible questions for the current step */}
      {visibleQuestions.map((question) => (
        <Container
          key={question.id}
          maxWidth="lg"
          sx={{
            bgcolor: "white",
            borderRadius: 4,
            pt: 3,
            px: { xs: 1.5, sm: 3 },
          }}
        >
          <ReviewQuestion
            question={question}
            onChange={handleAnswerChange}
            value={answers[question.id]}
            allAnswers={answers}
            error={!!validationErrors[question.id]}
            errorMessage={validationErrors[question.id]}
          />
        </Container>
      ))}

      {/* Navigation buttons */}
      <Stack direction="row" spacing={2} sx={{ pt: 2 }}>
        {currentStep > 0 && (
          <IconButton
            onClick={handlePrevious}
            aria-label="Previous step"
            sx={{
              color: "white",
              bgcolor: "rgba(255, 255, 255, 0.1)",
              "&:hover": { bgcolor: "rgba(255, 255, 255, 0.2)" },
            }}
          >
            <ArrowBackIcon aria-hidden="true" />
          </IconButton>
        )}

        {currentStep < STEPS.length - 1 ? (
          <IconButton
            onClick={handleNext}
            aria-label="Next step"
            aria-describedby={
              errorAnnouncement ? "required-error-message" : undefined
            }
            sx={{
              color: "white",
              bgcolor: "rgba(255, 255, 255, 0.1)",
              "&:hover": { bgcolor: "rgba(255, 255, 255, 0.2)" },
            }}
          >
            <ArrowForwardIcon aria-hidden="true" />
          </IconButton>
        ) : (
          <Button
            variant="contained"
            color="secondary"
            type="submit"
            disabled={isSubmitting}
          >
            {isSubmitting ? "Submitting..." : "Submit Review"}
          </Button>
        )}
      </Stack>

      {/* Submission error */}
      <Box
        role="alert"
        aria-atomic="true"
        sx={{ width: "100%", display: "flex", justifyContent: "center" }}
      >
        {error && (
          <Alert severity="error" role="none" sx={{ mx: 2, mb: 2 }}>
            <Typography variant="body2">{error}</Typography>
          </Alert>
        )}
      </Box>
    </Stack>
  );
}

export default ReviewPage;
