#!/usr/bin/env node

const fs = require("fs");
const path = require("path");

const ROOT = "/Users/Maksym_Stavytskyi/Downloads/2026-CCA-EPAM/course-reference/anthropic-ai-fluency-framework-foundations";

const lessons = [
  { index: 1, section: "Introduction to AI Fluency", sectionDir: "01-introduction-to-ai-fluency", lessonDir: "01-introduction-to-ai-fluency", lessonId: "291863", title: "Introduction to AI Fluency", videoUrl: "https://www.youtube.com/watch?v=JpGtOfSgR-c" },
  { index: 2, section: "The AI Fluency Framework", sectionDir: "02-the-ai-fluency-framework", lessonDir: "02-why-do-we-need-ai-fluency", lessonId: "291870", title: "Why do we need AI Fluency?", videoUrl: "https://www.youtube.com/watch?v=4szRHy_CT7s" },
  { index: 3, section: "The AI Fluency Framework", sectionDir: "02-the-ai-fluency-framework", lessonDir: "03-the-4d-framework", lessonId: "291876", title: "The 4D Framework", videoUrl: "https://www.youtube.com/watch?v=W4Ua6XFfX9w" },
  { index: 4, section: "Deep Dive 1: What is Generative AI? (Part 1)", sectionDir: "03-deep-dive-1-what-is-generative-ai-part-1", lessonDir: "04-generative-ai-fundamentals", lessonId: "291879", title: "Generative AI fundamentals", videoUrl: "https://www.youtube.com/watch?v=RyvXxApfHkk" },
  { index: 5, section: "Deep Dive 1: What is Generative AI? (Part 1)", sectionDir: "03-deep-dive-1-what-is-generative-ai-part-1", lessonDir: "05-capabilities-and-limitations", lessonId: "291880", title: "Capabilities & limitations", videoUrl: "https://www.youtube.com/watch?v=W5cga7xipRI" },
  { index: 6, section: "Delegation", sectionDir: "04-delegation", lessonDir: "06-a-closer-look-at-delegation", lessonId: "291883", title: "A closer look at Delegation", videoUrl: "https://www.youtube.com/watch?v=EljzyfdYkrc" },
  { index: 7, section: "Delegation", sectionDir: "04-delegation", lessonDir: "07-project-planning-and-delegation", lessonId: "291886", title: "Project planning and Delegation", videoUrl: null },
  { index: 8, section: "Description", sectionDir: "05-description", lessonDir: "08-a-closer-look-at-description", lessonId: "291891", title: "A closer look at Description", videoUrl: "https://www.youtube.com/watch?v=DmgujoZ1mmk" },
  { index: 9, section: "Deep Dive 2: Effective prompting techniques", sectionDir: "06-deep-dive-2-effective-prompting-techniques", lessonDir: "09-effective-prompting-techniques", lessonId: "291895", title: "Effective prompting techniques", videoUrl: "https://www.youtube.com/watch?v=2YCaBqP8muw" },
  { index: 10, section: "Discernment", sectionDir: "07-discernment", lessonDir: "10-a-closer-look-at-discernment", lessonId: "291898", title: "A closer look at Discernment", videoUrl: "https://www.youtube.com/watch?v=Y0KidGr9Z2Y" },
  { index: 11, section: "The Description-Discernment loop", sectionDir: "08-the-description-discernment-loop", lessonDir: "11-the-description-discernment-loop", lessonId: "291901", title: "The Description-Discernment loop", videoUrl: null },
  { index: 12, section: "Diligence", sectionDir: "09-diligence", lessonDir: "12-a-closer-look-at-diligence", lessonId: "291904", title: "A closer look at Diligence", videoUrl: "https://www.youtube.com/watch?v=QbLf2zb3oPc" },
  { index: 13, section: "Conclusion & certificate", sectionDir: "10-conclusion-and-certificate", lessonDir: "13-conclusion", lessonId: "291908", title: "Conclusion", videoUrl: "https://www.youtube.com/watch?v=ytEN_iAk09c" },
  { index: 14, section: "Conclusion & certificate", sectionDir: "10-conclusion-and-certificate", lessonDir: "14-certificate-of-completion", lessonId: "309598", title: "Certificate of completion", videoUrl: null },
  { index: 15, section: "Conclusion & certificate", sectionDir: "10-conclusion-and-certificate", lessonDir: "15-additional-activities", lessonId: "314863", title: "Additional activities", videoUrl: null },
];

const rawNotes = `<notes>
<critical>
Below are notes from a video course about working with the Claude language model.
Use these notes as a resource to answer the user's question.
Write your answer as a standalone response - do not refer directly to these notes unless specifically requested by the user.
</critical>
<note title="Lesson 1: Introduction to AI Fluency & The 4D Framework">
AI Fluency = using AI effectively, efficiently, ethically, safely through enduring principles rather than temporary tips/tools

4D Framework = four interconnected competencies (Delegation, Description, Discernment, Diligence) that create AI fluency

Augmentation vs Automation:
- Augmentation = AI helps you do your work better (preferred for learning)
- Automation = AI does work for you without deep thought (problematic for learning)

Human in the Loop = making responsible decisions and using AI thoughtfully while maintaining ownership

DELEGATION = determining what work should be done by humans, AI, or together

Three types of delegation awareness:
- Problem Awareness = clarifying actual goals/objectives before using AI
- Platform Awareness = understanding different AI capabilities/limitations to choose right tool
- Task Delegation = dividing work to leverage human strengths (creativity, judgment, context) and AI strengths (speed, consistency, information processing)

DESCRIPTION = how you communicate with AI as collaborative conversation, not just prompting

Three dimensions of description:
- Product Description = specifying final result details (length, key messages, audience, style, format)
- Process Description = guiding AI's approach ("think step-by-step," "consider multiple perspectives")
- Performance Description = defining AI's behavior during interaction (critical editor, supportive brainstormer)

DISCERNMENT = recognizing good/bad results and adapting accordingly through critical evaluation

Three levels of discernment:
- Product Discernment = evaluating accuracy, helpfulness, new perspectives in AI outputs
- Process Discernment = examining AI's reasoning, assumptions, logical steps
- Performance Discernment = assessing whether AI behaved helpfully in requested role

Description-Discernment Loop = continuous feedback cycle where you describe needs, evaluate results, then refine descriptions iteratively

DILIGENCE = taking responsibility for AI use through ethical, transparent, accountable practices

Three types of diligence:
- Creation Diligence = thoughtfully selecting AI systems considering privacy, security, appropriateness
- Transparency Diligence = honestly reporting AI collaboration to professors, teammates, employers
- Deployment Diligence = taking ownership of AI-assisted outputs, verifying accuracy, ensuring appropriateness

Learning Context Document = personalized reference document establishing academic context, learning goals, AI boundaries, and collaboration preferences for future AI sessions

Key Elements for Learning Context:
- Academic context (major, courses, strengths/weaknesses, goals)
- Learning style and challenges
- AI experience and boundaries
- Preferred support types (guidance vs task completion)
- Academic integrity considerations

Essential Principle = AI fluency skills remain relevant regardless of technological evolution because they focus on strategic thinking, communication, evaluation, and ethical responsibility rather than specific tools
</note>

<note title="Lesson 3: AI in Career Planning">
AI in Career Planning = using AI as thinking partner for career exploration, skill building, job searching while maintaining authenticity

Core Principle = AI handles information gathering/coaching, human drives strategy/decisions/values

Career Exploration Process:
- AI strengths = industry research, trend analysis, skill gap identification, salary insights, trajectory mapping, brainstorming roles
- Human responsibility = self-knowledge, values, trade-offs, life goals, gut instincts
- Two-part process = information gathering (AI) + personal reflection (human)

AI Career Exploration Tasks:
- Industry research = "What are emerging roles in sustainable tech combining environmental science with data analysis?"
- Skill gap analysis = "UX designer skills employers want vs bootcamp teaching"
- Market insights = "Real salary progression for entry-level consultants by city"
- Career trajectories = "Transition paths from teaching to corporate training"
- Role brainstorming = "Careers using journalism skills with better stability"
- Values clarification = AI asks questions to surface career goals/values

Skill Development with AI:
- Specific learning needs = replace "help me learn data analysis" with "marketing manager needing customer survey analysis skills starting with Excel pivot tables"
- AI as coach = create practice scenarios, provide feedback on samples, roleplay situations
- Active learning check = regularly assess if actually improving or just going through motions

Job Search Applications:
- Rule of thumb = AI handles brainstorming/coaching/drafts, human presents authentic self
- AI tasks = identify transferable skills, practice interview questions, find unique cover letter angles
- Human responsibility = professional expertise, career goals, authentic identity, final materials

Generic AI Content Problem = recruiters immediately recognize AI-generated resumes/cover letters as ineffective

Career Development Workflow:
Part 1 - Career Exploration (15 min):
- Share background with AI
- Research careers using similar skills, emerging roles, salary progressions, day-to-day realities
- AI-guided self-reflection on energy sources, trade-offs, values, success definition
- Create career map with 2-3 target roles and skill gaps

Part 2 - CV/Resume Improvement (15 min):
- Step 1: AI critiques current CV against specific job spec
- Step 2: AI gathers information to address improvement areas
- Step 3: Revise CV incorporating actual experiences with stronger language

Part 3 - Interview Preparation (15 min):
- AI analyzes role for 5 realistic questions
- One question at time with follow-ups
- Practice with specific examples
- AI provides feedback on content/clarity/relevance

Key Guidelines:
- AI helps practice/prepare, human must be authentic in actual situations
- Don't memorize scripts, understand experiences for flexible discussion
- Employers want to hire you, not AI version of you
- AI fluency itself = valuable career skill to highlight
- Track AI interactions, be transparent about AI assistance when appropriate

Authentication Principle = AI can help tell your story better but story starts and ends with your expertise
</note>

<note title="Lesson 4: Being the Human in the Loop">
**LESSON 4: BEING THE HUMAN IN THE LOOP**

**Core Concept**
Human in the Loop = Human maintains decision-making control in all AI interactions. You decide what to ask, evaluate AI outputs for accuracy/sense, determine if output is usable. Bring judgment, creativity, ethics to every interaction.

**Key Principles**
- AI fluency = collaborating with AI safely, efficiently, effectively, responsibly
- Leaders of tomorrow = those who partner with AI systems thoughtfully
- Your humanity = uniquely valuable (talents, experiences, knowledge, perspectives)
- AI enhances human capabilities, cannot replace human insight/judgment/care

**Essential Components of AI Fluency**
- Delegate thoughtfully
- Describe needs clearly  
- Think critically about outputs
- Follow through with care

**Personal AI Collaboration Policy Structure**

**Section 1: Usage Boundaries**
- Define when AI is appropriate (practice, exploration, building understanding)
- Define when to work independently (exams, demonstrating mastery, original thinking)
- Identify professional contexts where AI adds value
- Establish "red lines" = situations where you absolutely will not use AI

**Section 2: Learning Applications**
- AI as tutor/coach, not homework completer
- Maintain ability to explain everything you submit
- Use AI to enhance understanding, not bypass it
- Document specific strategies that work

**Section 3: Transparency Standards**
- When to proactively disclose AI assistance
- How to document AI contributions
- Level of detail to provide
- Handling ambiguous situations

**Section 4: Skill Maintenance**
- Core skills to practice without AI
- Regular "AI-free" work intervals
- Methods to verify continued learning
- Warning signs of over-reliance (and under-utilization)

**Section 5: Ethical Guidelines**
- Accuracy and fact-checking responsibilities
- Respect for others' work and ideas
- Privacy and data considerations
- Broader impacts of AI/computer use

**Section 6: Continuous Growth**
- Staying updated on AI capabilities
- Regular reflection intervals
- Policy adjustment process
- Knowledge sharing with others

**Critical Reflection Questions**
- Is AI engagement helping me grow?
- Am I developing skills needed for my future or just completing tasks?
- Am I being honest about AI's role in my work?
- Am I using AI in ways that align with my values?

**Implementation Guidelines**
- Keep policy realistic given context/constraints
- Make it concise enough to actually reference
- Include creation date and update plans
- Save in multiple accessible places
- Practice applying to real scenarios
- Share and discuss with others for accountability

**Course Completion Elements**
- 4D Framework for thoughtful AI interactions
- AI-augmented learning approach that enhances rather than replaces talent
- AI-augmented career thinking maintaining authenticity
- Personal AI policy reflecting individual values
- Foundation for AI leadership role

**Next Steps**
- Implement policy immediately
- Share learnings with peers
- Add AI Fluency to resume with evidence
- Stay curious about AI developments
- Help shape positive AI use in community
</note>

<note title="Lesson 2: AI as a Learning Partner">
**AI Learning Partner Framework**

Core Distinction = Using AI to do work vs using AI to learn
- AI doing work = borrowed intelligence, weakens critical thinking
- AI as learning partner = builds knowledge, enhances capability

**Consequences of AI Dependency**
- Exam failure without AI support
- Job interview difficulties explaining thinking
- Inability to evaluate AI advice quality
- Real-world problem solving deficits

**4Ds for Learning Context**

**Delegation (Learning Focus)**
Problem Awareness = Ask before using AI: What am I trying to learn? What's my learning goal?
Task Allocation = Keep learning-critical tasks (writing arguments), delegate support tasks (debate partner role)
Platform Selection = Choose AI systems designed for learning vs quick answers

**Description (Learning Configuration)**
Default AI Behavior = Designed to give direct answers (unhelpful for learning)
Learning Prompts = Configure AI as tutor/coach, not answer-giver
Effective Descriptions:
- "Ask me questions instead of explaining"
- "Point me toward solution without solving"
- "Help me dig deeper into my interpretation"

**Useful AI Learning Outputs:**
- Pointers/clues for difficult topics
- Comprehension testing questions
- Critical feedback from different perspectives
- Concept re-explanation with new examples
- Progressive practice problems
- Act as student for you to teach

**Discernment (Learning Evaluation)**
Learning Check Questions:
- Can I explain this to someone else?
- Can I solve similar problems without AI?
- Do I understand why, not just that it works?

Genuine Understanding vs Following Along = Trust internal sense of comprehension
Information Verification = Cross-check AI learning content with non-AI sources

**Diligence (Academic Integrity)**
Creation Diligence = Follow school AI policies, use approved systems
Transparency Diligence = Document AI interactions, develop disclosure skills
Deployment Diligence = Must explain every part of submitted work, apply concepts to new situations

**Exercise Structure**

**Part 1: AI Learning Partner Setup (15-30 min)**
Configuration Steps:
- Share learning context from Lesson 1
- Share video transcripts for AI understanding
- Specify learning vs assignment completion goals
- Define questioning vs direct answer approach

Study Protocols by Need:
- Problem-solving = hints/questions only
- Concept review = progressive difficulty testing
- Exam prep = quiz with explanation of wrong answers
- Writing = argument development through questioning
- Reading = explain concepts in own words
- Assignment planning = test understanding of requirements

**Part 2: Living Learning Journal (15-30 min)**
Journal Structure:
- Weekly concept work summary
- Understanding clarity assessment
- AI learning usage documentation
- Effective study strategy identification
- Practice needs identification
- Specific skill development notes

Tracking System:
- Weekly frequency recommended
- Monthly synthesis entries for patterns
- AI vs independent work notation
- "Aha moment" documentation
- Accountability through reflection prompts

**Key Outcomes**
Long-term Benefits = Real understanding, problem-solving skills, interview confidence, AI advice evaluation ability, workplace value
Investment Mindset = Building thinking/learning/adaptation capabilities beyond school completion
Competitive Advantage = Human intelligence/creativity/judgment skills in AI-accessible world
</note>

</notes>
`;

function ensureDir(dir) {
  fs.mkdirSync(dir, { recursive: true });
}

function decodeHtml(text) {
  return text
    .replace(/&nbsp;/g, " ")
    .replace(/&amp;/g, "&")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&#39;/g, "'")
    .replace(/&quot;/g, '"')
    .replace(/&mdash;/g, "-")
    .replace(/&ndash;/g, "-")
    .replace(/&rsquo;/g, "'")
    .replace(/&ldquo;/g, '"')
    .replace(/&rdquo;/g, '"');
}

function cleanupSummaryHtml(html) {
  return html
    .replace(/<div>\s*<h4 class="sj-text-downloads"[\s\S]*?<\/div>\s*/gi, "")
    .replace(/<h4[^>]*>\s*<span>\s*Summary\s*<\/span>\s*<\/h4>/gi, "");
}

function findBlockById(html, id) {
  const startToken = `id="${id}"`;
  const tokenIndex = html.indexOf(startToken);
  if (tokenIndex === -1) return null;
  const start = html.lastIndexOf("<div", tokenIndex);
  if (start === -1) return null;
  let depth = 0;
  for (let i = start; i < html.length; i++) {
    if (html.startsWith("<div", i)) depth += 1;
    if (html.startsWith("</div>", i)) {
      depth -= 1;
      if (depth === 0) return html.slice(start, i + "</div>".length);
    }
  }
  return null;
}

function innerHtml(divHtml) {
  const firstGt = divHtml.indexOf(">");
  const lastClose = divHtml.lastIndexOf("</div>");
  return divHtml.slice(firstGt + 1, lastClose);
}

function extractFallbackContent(html, title) {
  const start = html.indexOf(`<h2>${title}</h2>`);
  const footer = html.indexOf('<footer id="lp-footer">');
  if (start === -1 || footer === -1 || footer <= start) return "";
  const chunk = html.slice(start, footer);
  const matches = chunk.match(/<(h2|h3|h4|p|li)[^>]*>[\s\S]*?<\/\1>/gi);
  return matches ? matches.join("\n") : "";
}

function htmlToMarkdown(html) {
  let out = html;
  out = out.replace(/<p>\s*<img[^>]*src="([^"]+)"[^>]*>\s*<\/p>/gi, "\n![]($1)\n");
  out = out.replace(/<img[^>]*src="([^"]+)"[^>]*>/gi, "![]($1)");
  out = out.replace(/<h2[^>]*>([\s\S]*?)<\/h2>/gi, "\n## $1\n");
  out = out.replace(/<h3[^>]*>([\s\S]*?)<\/h3>/gi, "\n### $1\n");
  out = out.replace(/<h4[^>]*>([\s\S]*?)<\/h4>/gi, "\n#### $1\n");
  out = out.replace(/<li[^>]*>([\s\S]*?)<\/li>/gi, "\n- $1");
  out = out.replace(/<p[^>]*>([\s\S]*?)<\/p>/gi, "\n$1\n");
  out = out.replace(/<code[^>]*>([\s\S]*?)<\/code>/gi, "`$1`");
  out = out.replace(/<strong[^>]*>([\s\S]*?)<\/strong>/gi, "**$1**");
  out = out.replace(/<em[^>]*>([\s\S]*?)<\/em>/gi, "*$1*");
  out = out.replace(/<a[^>]*href="([^"]+)"[^>]*>([\s\S]*?)<\/a>/gi, "[$2]($1)");
  out = out.replace(/<br\s*\/?>/gi, "\n");
  out = out.replace(/<\/?(ul|ol|div|span)[^>]*>/gi, "\n");
  out = out.replace(/<[^>]+>/g, "");
  out = decodeHtml(out).replace(/\n{3,}/g, "\n\n").trim();
  return out ? `${out}\n` : "No lesson summary content found.\n";
}

function normalizeTitle(input) {
  return input.toLowerCase().replace(/[^a-z0-9]+/g, "");
}

function noteMap() {
  const out = new Map();
  const re = /<note title="([^"]+)">([\s\S]*?)<\/note>/g;
  for (const match of rawNotes.matchAll(re)) {
    out.set(normalizeTitle(match[1]), decodeHtml(match[2].trim()));
  }
  return out;
}

function stripTags(html) {
  return decodeHtml(html.replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim());
}

function writeTopLevelFiles() {
  ensureDir(ROOT);
  const readme = `# AI Fluency: Framework & Foundations

Local reference export for the Skilljar course.

- Source: https://anthropic.skilljar.com/ai-fluency-framework-foundations
- Exported on: ${new Date().toISOString()}
- Purpose: keep lesson text, downloads, images, notes, and downloaded YouTube media together for offline reference
`;
  const courseIndex = [
    "# Course Index",
    "",
    "## Lessons",
    "",
    ...lessons.map((lesson) => `${String(lesson.index).padStart(2, "0")}. ${lesson.title}\n   - Section: ${lesson.section}\n   - Source: https://anthropic.skilljar.com/ai-fluency-framework-foundations/${lesson.lessonId}`),
    "",
  ].join("\n");
  const courseNotesMd = rawNotes
    .replace(/<notes>\n?/, "# Course Notes\n\n")
    .replace(/<critical>[\s\S]*?<\/critical>\n?/, "")
    .replace(/<note title="([^"]+)">/g, "## $1\n\n")
    .replace(/<\/note>/g, "\n")
    .replace(/<\/notes>/g, "")
    .trim() + "\n";

  fs.writeFileSync(path.join(ROOT, "README.md"), readme);
  fs.writeFileSync(path.join(ROOT, "course-index.md"), courseIndex);
  fs.writeFileSync(path.join(ROOT, "course-notes.xml"), rawNotes);
  fs.writeFileSync(path.join(ROOT, "course-notes.md"), courseNotesMd);
}

function materialize() {
  writeTopLevelFiles();
  const notes = noteMap();

  for (const lesson of lessons) {
    const dir = path.join(ROOT, lesson.sectionDir, lesson.lessonDir);
    ensureDir(dir);
    const htmlPath = path.join(dir, "page.html");
    if (!fs.existsSync(htmlPath)) continue;

    const html = fs.readFileSync(htmlPath, "utf8");
    const summaryBlock = findBlockById(html, "details-pane-summary-content");
    let summaryInner = summaryBlock ? cleanupSummaryHtml(innerHtml(summaryBlock)) : "";
    if (!summaryInner.trim()) {
      summaryInner = extractFallbackContent(html, lesson.title);
    }

    fs.writeFileSync(path.join(dir, "page.md"), `# ${lesson.title}\n\n${htmlToMarkdown(summaryInner)}`);

    if (notes.has(normalizeTitle(lesson.title))) {
      fs.writeFileSync(path.join(dir, "notes.md"), `# Notes\n\n${notes.get(normalizeTitle(lesson.title))}\n`);
    }

    const downloads = fs.existsSync(path.join(dir, "downloads")) ? fs.readdirSync(path.join(dir, "downloads")).sort() : [];
    const assets = fs.existsSync(path.join(dir, "assets")) ? fs.readdirSync(path.join(dir, "assets")).sort() : [];
    const transcripts = fs.readdirSync(dir).filter((name) => /^video\..+\.srt$/.test(name) || /^video\..+\.vtt$/.test(name)).sort();
    const videoFile = fs.readdirSync(dir).find((name) => /^video\.(mp4|webm|mkv|mov)$/.test(name)) || null;

    const lessonJson = {
      course: "AI Fluency: Framework & Foundations",
      section: lesson.section,
      lesson_number: lesson.index,
      title: lesson.title,
      lesson_id: lesson.lessonId,
      source_url: `https://anthropic.skilljar.com/ai-fluency-framework-foundations/${lesson.lessonId}`,
      saved_at: new Date().toISOString(),
      page_html: "page.html",
      downloads,
      assets,
      transcripts,
      video_url: lesson.videoUrl,
      video_file: videoFile,
      page_excerpt: stripTags(summaryInner).slice(0, 500),
    };
    fs.writeFileSync(path.join(dir, "lesson.json"), JSON.stringify(lessonJson, null, 2) + "\n");
  }
}

materialize();
