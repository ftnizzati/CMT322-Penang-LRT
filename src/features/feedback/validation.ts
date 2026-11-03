import { todayInputValue } from "@/lib/datetime";
import { LIMITS } from "./constants";

export type ComplaintInput = {
  title: string;
  category: string;
  location: string;
  description: string;
  incidentDate: string;
  phone: string;
};

export type ComplaintField = keyof ComplaintInput;
export type ComplaintErrors = Partial<Record<ComplaintField, string>>;

const PHONE = /^[0-9+\-\s()]{7,20}$/;

export function validateComplaint(input: ComplaintInput): ComplaintErrors {
  const errors: ComplaintErrors = {};
  const title = input.title.trim();
  const description = input.description.trim();

  if (!input.category) errors.category = "Choose the type of problem.";

  if (title.length < LIMITS.titleMin) errors.title = `Give your complaint a short title (at least ${LIMITS.titleMin} characters).`;
  else if (title.length > LIMITS.titleMax) errors.title = `Keep the title under ${LIMITS.titleMax} characters.`;

  if (input.location.trim().length < 3) errors.location = "Tell us where the problem is (a road, junction or landmark).";

  if (!input.incidentDate) errors.incidentDate = "Choose the date you noticed the problem.";
  else if (input.incidentDate > todayInputValue()) errors.incidentDate = "The date cannot be in the future.";

  if (description.length < LIMITS.descriptionMin) {
    errors.description = `Please describe the problem in at least ${LIMITS.descriptionMin} characters so we can act on it.`;
  } else if (description.length > LIMITS.descriptionMax) {
    errors.description = `Keep the description under ${LIMITS.descriptionMax} characters.`;
  }

  if (input.phone.trim() && !PHONE.test(input.phone.trim())) errors.phone = "Enter a valid phone number or leave it empty.";

  return errors;
}

export function validateArea(value: string): string | undefined {
  if ((value ?? "").trim().length > 60) return "Keep this under 60 characters.";
}