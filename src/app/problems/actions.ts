"use server";

import { refresh } from "next/cache";
import { redirect } from "next/navigation";
import { contribute, withdrawContribution } from "@/core/contributions";
import { createProblem, deleteProblem, updateProblem, type ProblemInput } from "@/core/problems";
import { getSignedInUser } from "@/server/auth";
import { signInUrl } from "@/server/auth-config";
import { getDb } from "@/server/db";

/** What the form shows after a failed submit: the errors, plus what the person typed. */
export type FormState = { errors: Record<string, string>; values: Record<string, string>; attempt: number };

function readForm(formData: FormData): { input: ProblemInput; values: Record<string, string> } {
  const get = (k: string) => String(formData.get(k) ?? "");
  const values = {
    title: get("title"),
    description: get("description"),
    whoExperiences: get("whoExperiences"),
    workaround: get("workaround"),
    frequency: get("frequency"),
    impact: get("impact"),
    tags: get("tags"),
  };
  return {
    values,
    input: {
      ...values,
      frequency: values.frequency as ProblemInput["frequency"],
      impact: values.impact as ProblemInput["impact"],
      tags: values.tags.split(","),
    },
  };
}

async function requireUser(returnTo: string) {
  const user = await getSignedInUser();
  if (!user) redirect(signInUrl(returnTo));
  return user;
}

export async function createProblemAction(prev: FormState, formData: FormData): Promise<FormState> {
  const user = await requireUser("/problems/new");
  const { input, values } = readForm(formData);
  const result = await createProblem(await getDb(), user.id, input);
  if (!result.ok) return { errors: result.errors, values, attempt: prev.attempt + 1 };
  redirect(`/problems/${result.problem.id}`);
}

export async function updateProblemAction(problemId: string, prev: FormState, formData: FormData): Promise<FormState> {
  const user = await requireUser(`/problems/${problemId}/edit`);
  const { input, values } = readForm(formData);
  const result = await updateProblem(await getDb(), user.id, problemId, input);
  if (!result.ok && "reason" in result) redirect("/");
  if (!result.ok) return { errors: result.errors, values, attempt: prev.attempt + 1 };
  redirect(`/problems/${problemId}`);
}

export async function deleteProblemAction(problemId: string): Promise<void> {
  const user = await requireUser(`/problems/${problemId}/edit`);
  await deleteProblem(await getDb(), user.id, problemId);
  redirect("/");
}

/** What the "I face this too" form shows after a submit. */
export type ContributionFormState = { error: string | null; experience: string; attempt: number };

export async function contributeAction(
  problemId: string,
  prev: ContributionFormState,
  formData: FormData,
): Promise<ContributionFormState> {
  const user = await requireUser(`/problems/${problemId}`);
  const experience = String(formData.get("experience") ?? "");
  const result = await contribute(await getDb(), user.id, problemId, { experience });
  if (!result.ok && "errors" in result) return { error: result.errors.experience, experience, attempt: prev.attempt + 1 };
  if (!result.ok && result.reason === "not_found") redirect("/");
  if (!result.ok)
    return { error: "You posted this problem, so you can't add yourself to it.", experience, attempt: prev.attempt + 1 };
  refresh();
  return { error: null, experience: "", attempt: prev.attempt + 1 };
}

export async function withdrawContributionAction(problemId: string): Promise<void> {
  const user = await requireUser(`/problems/${problemId}`);
  await withdrawContribution(await getDb(), user.id, problemId);
  refresh();
}
