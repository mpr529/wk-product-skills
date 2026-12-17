# Shared AI Risk Rubric (reference)

The wording matches the wiki page "Shared AI Risk Rubric". When that page changes, change this file too.

## Part 1. Intended use

1. Intended use: the task, and the users it's for
2. Out of scope: what it must not be used for, and what it refuses
3. Where its output goes: a panel, a document, a system of record, or outside Workiva. If you can't say where the output goes, stop and find out
4. Stakeholders involved in the assessment, and how

## Part 2. EU AI Act questions

Rules for every question:

- Tick every box that applies.
- Write an explanation for every question, including when the answer is "None of the above". The SOP says "Answers to each question require a written justification".
- If you're unsure whether a box applies, treat it as ticked and take it to Legal.

### Question 1. Prohibited practices (Article 5)

> Legal's view: given Workiva's business, operations and current AI offerings, the answer here should be "None of the above" 100% of the time.

**Can the feature be used to:**

- [ ] Manipulate or deceive a person (subconsciously), so their behavior or decision-making is distorted, leading to significant harm to someone
- [ ] Exploit a person's vulnerabilities due to age, disability, or social or economic situation, so their behavior or decision-making is distorted, leading to significant harm to someone
- [ ] Score or classify people based on social behavior or personality traits ("social scoring"), leading to unjustified or unfavorable treatment of them
- [ ] Assess or predict the risk of a person committing a crime based on personality traits
- [ ] Create or expand facial recognition databases through untargeted scraping of facial images
- [ ] Infer people's emotions at the workplace or in educational institutions, except for medical or safety purposes
- [ ] Categorize people biometrically to deduce or infer race, political opinions, trade union membership, religious beliefs, sex life or sexual orientation
- [ ] Perform real-time remote biometric identification in public spaces for law enforcement
- [ ] None of the above

### Question 2. High-risk areas (Annex III)

> Legal's view: given Workiva's business, operations and current AI offerings, the answer here should be "None of the above" almost all, if not 100%, of the time.

**Could the feature be used in any of these areas, where failure or misuse could significantly harm people or their fundamental rights?**

- [ ] Remote biometric identification for biometric categorization or emotion recognition. Biometrics include fingerprint, retina, face, gaze tracking, voice, keystroke, handwritten signature and gait. Don't tick this if the only purpose is confirming a specific person is who they say they are
- [ ] Critical infrastructure, including digital infrastructure, road traffic and energy supply
- [ ] Workplace management, employee evaluation, allocating tasks based on behavior or personality traits, or performance management
- [ ] Education and vocational training: determining access to educational and vocational training institutions; evaluating learning outcomes; assessing the level of education a person will receive or can access; monitoring or detecting prohibited behavior of students during tests
- [ ] Essential private and public benefits or services, including finance, insurance, healthcare and emergency services
- [ ] Recruitment and access to work, such as filtering job applications, selecting candidates or assessing interview performance
- [ ] Law enforcement
- [ ] Migration, asylum and border control, including security risk assessments and examination of residence permits
- [ ] Administration of justice and democratic processes, including interpreting facts and the law, and elections
- [ ] None of the above

### Question 3. Exemption for Annex III high-risk features

_Answer only if you ticked a box in Question 2._

**Does at least one of these apply?**

- [ ] The feature performs a narrow procedural task
- [ ] The feature only improves the result of a previous human activity
- [ ] The feature only detects deviations from previous decision patterns and doesn't replace or influence the human assessment
- [ ] The feature performs a preparatory task for an assessment relevant to the Annex III use cases
- [ ] None of the above

What the SOP says happens if one applies: the feature isn't considered to pose significant harm to people's health, safety or fundamental rights. "Workiva must register the product in a European registry and the product has transparency requirements, and Workiva does not otherwise have high-risk provider requirements." Question 5 can cancel the exemption.

### Question 4. Transparency obligations (Article 50)

**Can the feature be used to:**

- [ ] Interact directly with people
- [ ] Recognize people's emotions or categorize biometrics
- [ ] Generate or manipulate content (video, audio, images) that can be used for deep fakes
- [ ] Generate or manipulate text used to inform the public
- [ ] None of the above

What Article 50 of the EU AI Act requires if a box is ticked, one line per box (boxes 1 to 4):

1. Providers must make sure the system is designed and developed "in such a way that the natural persons concerned are informed that they are interacting with an AI system", unless that's obvious to a reasonably well-informed person in the context. (Article 50(1))
2. Deployers "shall inform the natural persons exposed thereto of the operation of the system", and process personal data under the GDPR. (Article 50(3))
3. Providers must make sure the outputs "are marked in a machine-readable format and detectable as artificially generated or manipulated". (Article 50(2)) Deployers of a deep fake "shall disclose that the content has been artificially generated or manipulated". (Article 50(4))
4. The machine-readable marking in Article 50(2) also covers generated text. Deployers must disclose that text published "with the purpose of informing the public on matters of public interest" was artificially generated or manipulated, unless it went through human review or editorial control and someone holds editorial responsibility for it. (Article 50(4))

For every box: the information must be given "in a clear and distinguishable manner at the latest at the time of the first interaction or exposure", and meet accessibility requirements. (Article 50(5))

Exception to the marking: Article 50(2) doesn't apply where the AI only performs an assistive function for standard editing, or doesn't substantially alter the input data or its meaning.

Workiva's role: Legal confirmed that Workiva's role under the EU AI Act for product development is "provider". Legal confirms what the disclosure must include.

### Question 5. Profiling

**Does the feature profile individuals? The SOP defines profiling as "any form of automated processing of personal data consisting of the use of personal data to evaluate certain personal aspects relating to a natural person, in particular to analyse or predict aspects concerning that natural person's performance at work, economic situation, health, personal preferences, interests, reliability, behaviour, location or movements."**

- [ ] Yes. If you ticked a box in Question 2, the Question 3 exemption doesn't apply, and the feature stays high-risk
- [ ] No

### EU AI Act risk category

Record one, plus transparency if Question 4 has a box ticked.

| Category | When |
|---|---|
| Prohibited | Any box in Question 1 |
| High-risk | Any box in Question 2, unless Question 3 has a condition met and Question 5 is "No" |
| High-risk, exemption claimed | Any box in Question 2, a condition met in Question 3, and Question 5 is "No". Legal confirms |
| Requiring only transparency | None of the above, and any box in Question 4 |
| None of these | No category above applies. The SOP doesn't name this outcome. Name to be confirmed with Legal |

Question 1 ticked: stop, go to Legal and AI Governance. Question 2 ticked: the tier is High; skip Part 3 and take it to Legal.

## Part 3. Risk scoring

Skip this part if Question 1 or 2 has a box ticked. The tier answers one question: if the AI gets this wrong, how bad is it?

Score six factors from 0 to 3. F1 and F3 set the tier together. F2, F5 and F6 can raise it. F4 is recorded, but doesn't change the tier. Don't add the scores up. If you don't know a fact, use the answer that gives the higher tier, write "not confirmed", and find out.

| Factor | Question | 0 | 1 | 2 | 3 |
|---|---|---|---|---|---|
| **F1 Severity** | If it's wrong and nobody notices, what's the worst realistic result? | Inconvenience. Someone loses a few minutes | Lost time or rework inside one team | A wrong decision, or wrong wording that gets published | A wrong number in a report, or a wrong conclusion that someone signs or gives to an auditor or regulator. Or harm to a person's job, rights, credit or health |
| **F2 Detectability and reversibility** | Can the person who reviews it check it, and can a mistake be undone? Score the worse one | Obvious at a glance, and undone in one click | The product shows a source they can check it against, and it's easy to undo | The product shows no source, or the proof is in another system. Or undoing it takes a lot of work | It can't be undone: it's been sent, filed or overwritten |
| **F3 Autonomy** | How much does a person stay in the loop? | The AI only answers or shows information. It changes nothing | A person accepts, inserts or copies each item before it counts | One approval covers many items, or a person reviews after the AI has made the change | No review step in the product, customers build their own agents with it, or outside AI tools can use it to change things |
| **F4 Reliance and reach** | Who relies on it without seeing the AI step? | Nobody. It's optional | The person using it, who still checks it line by line | People who use it as a main input, and will likely skim | People outside the reviewing team, such as boards, auditors, regulators or investors |
| **F5 Regulatory exposure** | Does it become part of a regulated record, or profile people? | Not in a regulated workflow | It supports one, but isn't the record | It becomes part of the record, such as a filing, audit evidence, SOX documentation or a sustainability report | It profiles people (Question 5 is "Yes") |
| **F6 Data sensitivity** | What's the most sensitive data it's made to read or write? | Public content only | Customer business content, and incidental names | Records about people, or results that aren't public yet | Health or biometric data, payment card data, government ID numbers or passwords |

### The tier

| | F1 is 0 or 1: lost time | F1 is 2: wrong decision or wording | F1 is 3: wrong number or official conclusion |
|---|---|---|---|
| **F3 is 0 or 1: every item reviewed first** | Low | Low | Medium |
| **F3 is 2: many at once, or afterward** | Low | Medium | High |
| **F3 is 3: no review step, or customers or outside AI tools decide** | Low | High | High |

### What can raise it

| Rule | If | Then |
|---|---|---|
| 1 | F1 is 2, and F2 is 2 | At least Medium. Review only works if people can check the answer and fix a mistake |
| 2 | F2 is 3 | At least Medium |
| 3 | F6 is 3 | At least Medium |
| 4 | F5 is 3 | High, and Legal reviews it |

### Scoring tips

- **F1: not all reports and filings are equal.** Look at what the AI adds, not only at where it ends up. Repeating a number that's already there is wording (2). Working one out, choosing it or deciding where it goes is a number (3).
- **F1 is 2:** an audit plan, a list of risks, who gets which task, a check of what's missing from a draft, which reports or forms a company has to file, commentary in a board pack, the written parts of a 10-K, 8-K or sustainability report, or cover page details and their XBRL tags.
- **F1 is 3:** amounts in the financial statements and their XBRL tags, the setup that decides where amounts go, an earnings release, reported emissions, numbers in a report to a bank regulator, or a conclusion that a SOX control works or that audit evidence is complete.
- **F2: what counts as a source.** A link or reference to where the information came from. If the AI only uses what the person typed or has open, that counts too. If it adds anything from somewhere else, it needs a link. An explanation or a confidence rating isn't a source.
- **F3: outside AI tools.** Score 3 if an AI tool from outside Workiva can use the feature to change things. For example, Workiva MCP lets outside AI tools read and change Workiva documents.
- **F3: what counts as one item.** One paragraph, one suggestion, one chart or one record. One draft or chart shown straight away to the person who asked for it scores 1. "Accept all", a bulk import, or one sign-off for a whole report, form or list is many items. A note that says "please review" isn't a review step.
- **F5: board and audit committee content.** Score 1, unless the document itself is a regulated filing or audit evidence.
- **F6: normal use.** Score the most sensitive data it's made to read in normal use, not rare accidents.

### Real examples

| Feature | F1 | F2 | F3 | F4 | F5 | F6 | Tier | Why |
|---|---|---|---|---|---|---|---|---|
| Control History Insight | 2 | 1 | 0 | 1 | 1 | 1 | Low | It summarizes what changed in a customer's controls. It changes nothing, and it links to each control, so people can check it |
| Benchmarking | 2 | 1 | 1 | 3 | 2 | 2 | Low | It compares a report with other companies' public filings, and links to each filing. Nothing reaches the customer's report unless the user copies or inserts it |
| Variance Hub | 2 | 2 | 1 | 3 | 2 | 2 | Medium | It drafts the reasons a number changed, and a person approves the text. But the detail behind the number is often in another system, so the reviewer can't check it on the spot |
| Population File Summary | 3 | 2 | 0 | 2 | 2 | 1 | Medium | It writes a summary about whether a population file is complete and accurate, which is audit evidence. The AI doesn't accept the evidence. A person still does |
| Reporting Obligations | 2 | 1 | 2 | 2 | 1 | 1 | Medium | It suggests which reports each company has to file, and shows why. People can accept many at once after one confirmation, so some may not get a close look |
| AI-assisted account import | 3 | 2 | 2 | 2 | 2 | 1 | High | The AI never saves anything itself, and people see every row first. But one click saves them all, which can be hundreds of accounts, and they decide which line of the financial statements each amount goes to |
| Agent Studio | 3 | 2 | 3 | 2 | 2 | 2 | High | Customers build their own agents for work like control testing and closing the quarter. By default a person confirms every change, but customers can choose a mode with fewer stops |

**Features that score High and write or act** need an audit trail and a way to undo each AI change.

### What the tier means for testing

The more harm a mistake could do, the harder you test. The PM decides how much testing is enough.

| | Low | Medium | High |
|---|---|---|---|
| **Test cases** | A focused set that covers each top failure risk | A broader set, with more realistic examples | The broadest set, checked by a subject-matter expert |
| **Graders** | The recommended graders, and any that apply | All graders that apply | All graders that apply, plus custom graders for any risk the standard ones don't cover |
| **Pass marks** | Set by the PM | Stricter than Low | The strictest, especially for safety and prompt injection |
| **System prompt tests** | The basic set | The full set | The full set. Consider people outside the team trying to break it |
| **People reading the answers** | Always. A person reads a sample | Always, with subject-matter expertise where the answer needs it | Always. A subject-matter expert reads a larger sample |
| **Testing again** | When the model, prompt or data source changes | Same as Low | Also before each release stage, and more often after launch |

The testing guidance explains each row.

### If you're stuck

- **Score the design, not the promises.** Planned testing, training and disclaimers don't change a score. Only a design change can.
- **Two scores fit:** take the higher one and say why. Think of the worst realistic mistake, not the worst imaginable one.
- **Several modes or versions:** score the riskiest one customers can use today. Score it again before a riskier one is released.
- **A fact is missing:** ask Engineering, or try the product. Until you know, use the answer that gives the higher tier and write "not confirmed".
- **No AI in this release, or no AI of its own,** such as a panel that only starts other AI features: don't give it a tier. Say so, and give each of the other features its own. Workiva MCP does get a tier, because it lets outside AI tools change things.
- **Two AI features in one project:** give each one its own tier.
- **It's part of another AI feature,** such as a search behind a chat: score what this part does. If it lets the bigger feature do something new, score the bigger feature again.
- **Another team adds a tool to your feature:** score the whole feature again with the tool in it.

### Writing the rationale

Name F1 and F3 with their scores, any rule that raised the tier, and the design choice that keeps a score down, so reviewers know what must not change. Never "High because AI is involved."

## What gets recorded

| Item | What it is |
|---|---|
| Intended use, out of scope, and where output goes | The basis for every answer below. Reviewers can check the assessment against it |
| Stakeholders involved | Who took part in the assessment, and how. Required by the SOP |
| EU AI Act answers (Questions 1 to 5) | Every box ticked, with a written explanation for every question. Required by the SOP |
| EU AI Act risk category | Prohibited, high-risk, high-risk with exemption claimed, requiring only transparency, or none of these. Legal's minimum requirement |
| Rubric scores and rules | F1 to F6, and every rule that applies. Not needed when the EU AI Act questions set the tier |
| Risk tier (required) | Low, Medium or High. Sets how much testing and review the feature gets |
| Risk rationale | Why that tier, naming the factors that drive it |
| Legal or regulatory review status | Whether Legal needs to review it, and whether that review is complete or pending, with an owner and expected date. Needed when any EU AI Act question has a box ticked or is unsure, or F5 = 3 |
| Legal review link | The record of what Legal considered, concluded, and any conditions |
| Tier sign-off | Name, role and date. Who signs off at each tier is for the AI PDLC team to decide, with input from Governance |
| Last assessed and why | Date, and whether it was the first assessment or a re-assessment trigger |

## When to re-assess

Loop back to Part 1 and re-run the whole assessment, then update the tier, rationale and sign-off, when any of these happen:

- A new intended use, or a material change to the system's purpose
- Launch in a new market or jurisdiction, or expansion to a new regulated function
- A model upgrade, retraining event, supplier model version change or provider change, or substantial changes made by the underlying model or system provider
- A new data source or data class, or a change in the categories of input data or affected users
- Repeated incidents, complaints or internal escalations, or security, privacy or resilience incidents affecting the system
- Evidence that a mitigation is no longer effective
- Failure to meet predefined performance or quality thresholds, or other operational metric changes
- The application environment evolves
- The EU AI Act changes or a new article comes into effect
- Any increase in autonomy (suggest becomes write, batch approval becomes automatic)
- Output starts leaving Workiva
- Before each release stage
- Periodic review: at least yearly for anything in production
