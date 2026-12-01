export const topics = {
  "topic-family": "Family & everyday",
  "topic-safety": "Safety & privacy",
  "topic-coding": "Coding & local AI",
  "topic-creative": "Images & design",
  "topic-media": "Video & audio",
  "topic-learning": "Learning",
  "topic-research": "Research",
  "topic-automation": "Automation",
  "topic-writing": "Writing",
  "topic-productivity": "Productivity",
} as const;

export type Topic = keyof typeof topics;
