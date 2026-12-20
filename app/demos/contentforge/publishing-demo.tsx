"use client";

import { useState, type FormEvent } from "react";
import { ResetDemo } from "../reset-demo";

type Story = { title: string; summary: string; body: string };
type Edition = { draft: Story; published: Story };

const publications = {
  workshop: {
    name: "The Workshop Journal",
    section: "Field notes",
    story: {
      title: "What the workbench remembers",
      summary: "A Saturday at a repair café, where the most valuable tool was a good question.",
      body: "By ten in the morning, the folding tables held a desk lamp, two radios, and a toaster with a stubborn lever. Volunteers set each object beside a paper tag and asked its owner when it had last worked. The answers were often enough to decide where to begin.\n\nAt noon, the lamp went home with a new switch. The toaster stayed for parts. On the way out, its owner left a note with the model number and a sketch of the spring. That was a repair of a different kind: the next person would have a place to start.",
    },
  },
  margin: {
    name: "The Margin Review",
    section: "Reading life",
    story: {
      title: "A city in the margins",
      summary: "What a secondhand atlas can tell us about the people who carried it.",
      body: "The atlas was two editions out of date and still folded open to the harbor. Someone had circled a bakery in pencil and drawn a short line from the train station to the water. A date in the corner suggested it was a route they took more than once.\n\nI followed it on a rainy Friday. The bakery had become a pharmacy, but the view at the end of the street was still there. I drew a small square where I’d stood, then put the atlas back in my bag.",
    },
  },
} satisfies Record<string, { name: string; section: string; story: Story }>;

type Publication = keyof typeof publications;

const initialEditions: Record<Publication, Edition> = {
  workshop: { draft: publications.workshop.story, published: publications.workshop.story },
  margin: { draft: publications.margin.story, published: publications.margin.story },
};

const storyFields = [
  { key: "title", label: "Headline", maxLength: 110 },
  { key: "summary", label: "Summary", maxLength: 220 },
  { key: "body", label: "Story", maxLength: 2400 },
] as const;

export function PublishingDemo() {
  const [selected, setSelected] = useState<Publication>("workshop");
  const [editions, setEditions] = useState(initialEditions);
  const [notice, setNotice] = useState("");
  const publication = publications[selected];
  const { draft, published } = editions[selected];
  const hasChanges = storyFields.some(({ key }) => draft[key].trim() !== published[key]);
  const canPublish = hasChanges && storyFields.every(({ key }) => draft[key].trim().length > 0);

  function editStory(key: keyof Story, value: string) {
    setEditions((current) => ({
      ...current,
      [selected]: { ...current[selected], draft: { ...current[selected].draft, [key]: value } },
    }));
    setNotice("");
  }

  function publishStory(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!canPublish) return;
    const story = { title: draft.title.trim(), summary: draft.summary.trim(), body: draft.body.trim() };
    setEditions((current) => ({ ...current, [selected]: { draft: story, published: story } }));
    setNotice(`Published to ${publication.name}.`);
  }

  return (
    <div className="publishing-studio">
      <div className="publishing-toolbar">
        <div className="demo-control">
          <label htmlFor="publishing-publication">Publication</label>
          <select id="publishing-publication" value={selected} onChange={(event) => {
            setSelected(event.target.value as Publication);
            setNotice("");
          }}>
            {Object.entries(publications).map(([key, { name }]) => <option value={key} key={key}>{name}</option>)}
          </select>
        </div>
        <div className="demo-reset-bar">
          <span className="demo-small">Sample stories · Edits stay in this tab</span>
          <ResetDemo onReset={() => {
            setSelected("workshop");
            setEditions(initialEditions);
            setNotice("");
          }} />
        </div>
      </div>

      <div className="publishing-spread">
        <form className="demo-panel publishing-editor" aria-labelledby="publishing-editor" onSubmit={publishStory}>
          <div className="publishing-editor-heading">
            <h2 id="publishing-editor">Story editor</h2>
            <p className="demo-small muted">{hasChanges ? "Unpublished changes" : "Up to date"}</p>
          </div>
          <div className="publishing-fields">
            {storyFields.map(({ key, label, maxLength }) => (
              <div key={key}>
                <label htmlFor={`publishing-${key}`}>{label}</label>
                {key === "title" ? (
                  <input id={`publishing-${key}`} type="text" value={draft[key]} required maxLength={maxLength}
                    onChange={(event) => editStory(key, event.target.value)} />
                ) : (
                  <textarea id={`publishing-${key}`} value={draft[key]} required maxLength={maxLength}
                    rows={key === "body" ? 8 : 2} onChange={(event) => editStory(key, event.target.value)} />
                )}
              </div>
            ))}
          </div>
          <div className="publishing-actions">
            <button className="button-primary" type="submit" disabled={!canPublish}>
              Publish story <span aria-hidden="true">→</span>
            </button>
            <p className="demo-small" role="status">{notice}</p>
          </div>
        </form>

        <section className="publishing-reader" aria-labelledby="publishing-reader" data-publication={selected}>
          <h2 className="mono" id="publishing-reader">Reader edition</h2>
          <article>
            <header>
              <p className="publishing-masthead">{publication.name}</p>
              <p className="mono publishing-section">{publication.section}</p>
              <h3>{published.title}</h3>
              <p className="publishing-summary">{published.summary}</p>
            </header>
            <p className="publishing-body">{published.body}</p>
          </article>
        </section>
      </div>
    </div>
  );
}
