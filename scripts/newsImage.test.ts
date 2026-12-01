import { strict as assert } from "node:assert";
import fs from "node:fs";
import path from "node:path";
import test from "node:test";
import matter from "gray-matter";
import { chooseNewsImage, imageFitsNewsStory, isNewsImagePath, newsImagePath, newsImageTopic } from "../lib/news-image";

test("news image topics follow the article's actual subject", () => {
  assert.equal(newsImageTopic("Gemini marks a new Google model family"), "models");
  assert.equal(newsImageTopic("The EU finalizes its AI Act and deepfake ban"), "policy");
  assert.equal(newsImageTopic("Claude designs leaner quantum circuits with verification"), "science");
  assert.equal(newsImageTopic("A parent checks a child's AI settings"), "family");
  assert.equal(newsImageTopic("Claude programs a robot dog", ["robotics"]), "robotics");
  assert.equal(chooseNewsImage("A new language model arrives", [], ["models"]), "model-architecture");
});

test("every news post uses an existing illustration and robotics art stays on robotics news", () => {
  const dir = path.join(process.cwd(), "content", "news");
  const posts = fs.readdirSync(dir).filter((file) => file.endsWith(".md"));
  assert.ok(posts.length > 0);
  for (const file of posts) {
    const data = matter(fs.readFileSync(path.join(dir, file), "utf8")).data;
    assert.ok(isNewsImagePath(data.image), `${file} has an unapproved image`);
    assert.ok(fs.existsSync(path.join(process.cwd(), "public", String(data.image).slice(1))), `${file} is missing its image file`);
    assert.ok(imageFitsNewsStory(String(data.title), data.tags || [], String(data.image)), `${file} image does not match its subject`);
    if (data.image === newsImagePath("robotics")) assert.match(`${data.title} ${(data.tags || []).join(" ")}`, /robot/i, `${file} is not about robotics`);
  }
});
