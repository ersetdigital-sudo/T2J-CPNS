import type { Metadata } from "next";
import { notFound, redirect } from "next/navigation";
import { requireUser } from "@/lib/auth";
import { getAttempt, getAnswers, getExamPayload } from "@/lib/queries/peserta";
import { ExamRunner } from "./exam-runner";

export const metadata: Metadata = { title: "Ujian" };

export default async function UjianPage({
  params,
}: {
  params: Promise<{ attemptId: string }>;
}) {
  const { attemptId } = await params;
  await requireUser(`/ujian/${attemptId}`);

  const attempt = await getAttempt(attemptId);
  if (!attempt) notFound();

  // Already submitted → go to result
  if (attempt.status !== "in_progress") redirect(`/hasil/${attemptId}`);

  const payload = await getExamPayload(attemptId);
  if (!payload) notFound();

  const answers = await getAnswers(attemptId);

  return (
    <ExamRunner
      initial={payload}
      initialAnswers={answers.map((a) => ({
        question_id: a.question_id,
        selected_option_id: a.selected_option_id,
        is_flagged: a.is_flagged,
      }))}
    />
  );
}