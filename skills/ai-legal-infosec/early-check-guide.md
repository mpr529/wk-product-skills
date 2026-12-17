# What to tell Legal and InfoSec early

Source: the wiki page [Earlier Legal and InfoSec Reviews](https://wiki.atl.workiva.net/spaces/DMA/pages/553818788/Earlier+Legal+and+InfoSec+Reviews) (page `553818788`). When that page changes, change this file too.

A two-minute list for PMs building an AI feature.

It's much easier to change a plan than a finished feature. So before building starts, read the two lists below. If a line fits your feature, say so early. You don't need to know the answer. You only need to point it out.

**Not sure if a line fits? Mention it anyway.**

## Tell Legal if your feature…

| If your feature… | Why it matters |
| :- | :- |
| Uses customer data for something new, like insights or something we'd sell | Our contracts limit what we can do with customers' data, and that's hard to change later |
| Uses content from outside, like web pages or reports we'd collect automatically | We may need a licence to use it |
| Will handle health records or payment card data | These come with extra rules, and sometimes special contract terms |
| Is meant for a heavily regulated industry, like banking, healthcare, nuclear energy or government | These customers have stricter rules to follow |
| Is meant for places with their own AI or data rules, like the EU or parts of Canada | The same feature can face different rules in different places |
| Lets another company handle customer data | The promises we make to customers have to hold for that company too |

### Also worth mentioning (Legal still needs to confirm these)

| If your feature… | Why it could matter |
| :- | :- |
| Scores, ranks or helps decide things about people, like hiring, performance or credit | Stricter EU rules can apply |
| Talks directly with people, or creates content for the public | People may need to be told it's AI |
| Uses people's personal details in a new way, or sends them from the EU to another country | EU privacy law limits both |
| Uses customer data to train or improve an AI model | It may go beyond what our contracts allow |

**When:** at the Product Brief (Final) step, before building starts.

**What to tell them:**
- What the feature is for.
- What data customers will put in it. Be specific. "Quarterly sales figures" helps. "Anything" doesn't.
- Which industries and countries it's for.

**How:** email legal@workiva.com, or contact Lynn Peng directly.

## Tell InfoSec if your feature…

| If your feature… | Why it matters |
| :- | :- |
| Uses customers' own data | It needs our strongest protection, so one customer's data never reaches another |
| Lets AI write or run code or scripts | Code we didn't write ourselves can do harm, so it needs checks and limits |
| Uses something we didn't build, like another company's product, its AI, or free "open-source" code | It has to be checked first, and there may be a safer choice |

If you're using another company's product or turning on its AI, Procurement and Legal want to know too.

### Also worth mentioning (InfoSec still needs to confirm these)

| If your feature… | Why it could matter |
| :- | :- |
| Is meant for government customers | Government work comes with extra security rules |
| Lets AI make changes or take actions, even if a person approves them first | The limits and the approval step have to hold up |
| Lets outside tools or other AI agents connect to it | We need to know who or what is on the other end |

**When:** at the technical plan step, before building starts.

**What to bring:**
- A short description of what the feature is for.
- A simple picture of how the parts fit together. Engineering can give you this from the technical plan.

**How:** ask for a Security Consultation in the [service desk portal](https://jira.atl.workiva.net/servicedesk/customer/portal/122). It creates a ticket for InfoSec.

## Nothing on the lists fits?

Good. You still do the Legal check and the InfoSec review. You just have nothing special to call out.

The full Legal and InfoSec reviews still happen at the end of development. If your plans change before then, like new data or a new market, read the lists again.
