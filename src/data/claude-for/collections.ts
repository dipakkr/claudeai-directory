import type { TopicSlug } from "./topics";

type Reference = { label: string; href: string };

export type Collection = {
  title: string;
  video: {
    id: string;
    duration: string;
    title: string;
    description: string;
    moments: { seconds: number; label: string }[];
  };
  heading: string;
  chapters: {
    question: string;
    answer: string;
    comparison?: { label: string; text: string }[];
    steps: string[];
    sources: Reference[];
  }[];
  resources: (Reference & {
    platform: "GitHub" | "LinkedIn" | "Reddit" | "Article";
    author: string;
    note: string;
    metric?: string;
  })[];
};

const salesSkill = (name: string, label: string) => ({
  label,
  href: `https://github.com/anthropics/knowledge-work-plugins/blob/main/sales/skills/${name}/SKILL.md`,
});

const marketingSkill = (name: string, label: string) => ({
  label,
  href: `https://github.com/coreyhaines31/marketingskills/blob/main/skills/${name}/SKILL.md`,
});

const academy = (name: string, label: string) => ({
  label,
  href: `https://academy.claude.com/use-cases/${name}`,
});

const seo = "https://github.com/AgriciDaniel/claude-seo";
const ahrefs = "https://ahrefs.com/blog/claude-code-for-seo/";

export const collections: Record<TopicSlug, Collection> = {
  sales: {
    title: "Claude for Sales | From Discovery Call to Close",
    video: {
      id: "dDg7vhvtbEE",
      duration: "3:32",
      title: "One call, three different follow-ups",
      description: "Brittney Tong at Anthropic shows how she prepares for a meeting in Claude Cowork. Watch how she separates her own tasks, a Slack recap and the email her customer will receive.",
      moments: [
        { seconds: 126, label: "Account brief" },
        { seconds: 157, label: "Call transcript" },
        { seconds: 187, label: "Final review" },
      ],
    },
    heading: "From the first call to a decision",
    chapters: [
      {
        question: "What did the buyer actually agree to?",
        answer: "In Claude Academy’s Acme example, the sales rep records one next step. Claude lists two. Before you send a recap, check which action came from the call.",
        comparison: [
          { label: "Rep’s call notes", text: "“Next step is technical demo with ops team.”" },
          { label: "Extra action in Claude’s draft", text: "“Send competitive comparison materials”" },
        ],
        steps: [
          "Attach approved call notes in Claude. With Anthropic’s Sales plugin installed, run /sales:call-summary to draft a customer email and a separate internal summary.",
          "Match each commitment to a line in the notes. The end of Q1 is Acme’s decision target. It says nothing about when the demo is booked.",
          "Keep the comparison on the internal task list. In the customer email, ask who from operations should attend and confirm a time.",
        ],
        sources: [
          academy("log-sales-calls-to-your-crm", "Claude Academy · Acme call notes"),
          salesSkill("call-summary", "Anthropic · Call summary"),
          { label: "r/ClaudeAI · Checking the transcript", href: "https://www.reddit.com/r/ClaudeAI/comments/1xing9e/how_to_get_the_most_out_of_claude_in_a_sales_role/" },
        ],
      },
      {
        question: "Which accounts deserve a call this week?",
        answer: "Anthropic’s lead triage skill ranks prospects against the seller’s own definition of a good customer. Claude Academy shows how to build that context from previous wins and losses.",
        steps: [
          "Give Claude a shortlist and a few past deals in the same market and price range. Include losses so Claude can flag patterns that also appear in deals you never won.",
          "Separate company fit from recent buying activity. Look for a dated request, an expiring contract or a specific use case in the account history.",
          "Check the source of each signal before choosing whom to call. If timing is unknown, make that the first discovery question.",
        ],
        sources: [
          salesSkill("lead-triage", "Anthropic · Lead triage"),
          academy("prepare-for-sales-deals", "Claude Academy · Comparable deals"),
        ],
      },
      {
        question: "Who else needs to be in the room?",
        answer: "A contact can explain the problem without having authority to approve a purchase. Anthropic’s stakeholder map distinguishes those roles and identifies missing introductions.",
        steps: [
          "Use Claude to compare meeting attendees with the people mentioned in emails and call notes. Record who will use the product, evaluate it and approve the spend.",
          "Check each role against what the person actually said or did. Leave the budget owner unknown if the only evidence is a job title.",
          "Use the next call to find out how the decision will be made and who needs to see the evidence first.",
        ],
        sources: [
          salesSkill("stakeholder-map", "Anthropic · Stakeholder map"),
          academy("call-prep-sheet", "Claude Academy · Call preparation"),
        ],
      },
      {
        question: "Why hasn’t this deal moved?",
        answer: "Anthropic’s deal review compares the requirements for the next sales stage with the evidence in the account. A sent proposal tells you what the seller did. The buyer’s response tells you whether a review has started.",
        steps: [
          "Gather the current stage, the last buyer reply and any agreed milestones. Check for a missed date or an approval nobody owns.",
          "Have Claude list what is missing for the next stage and what can wait until later. Identify the first dependency the buyer can resolve.",
          "Use the next message to resolve that dependency. Keep the deal at its current stage until the buyer confirms progress.",
        ],
        sources: [salesSkill("deal-advance-gap", "Anthropic · Deal advancement criteria")],
      },
      {
        question: "Is a price objection really about budget?",
        answer: "Anthropic’s objection skill starts with the buyer’s wording. An absolute spending cap calls for a different conversation from uncertainty about whether the product will pay for itself.",
        steps: [
          "Give Claude the exact objection and the discussion immediately before it. Ask it to extract what the buyer said about budget, alternatives and the expected result.",
          "Compare it with similar closed deals. Select a proof point you can substantiate and are allowed to share.",
          "If the reason is still ambiguous, clarify it before discussing a concession. Check any proposed terms against the approved offer.",
        ],
        sources: [
          salesSkill("handle-objection", "Anthropic · Objection handling"),
          academy("build-a-battle-card-library", "Claude Academy · Competitive comparisons"),
        ],
      },
      {
        question: "What has to happen before signature?",
        answer: "Anthropic’s close plan pairs the buyer’s business case with a sequence of approvals. The critical distinction is which milestones the buyer has confirmed and which dates the rep is aiming for.",
        steps: [
          "Collect the buyer’s measures of success, current costs and reason for acting now. Leave financial benefits unquantified when the inputs are missing.",
          "Have Claude work back from the requested start date through implementation, signature, procurement and technical review. Mark a person responsible for each agreed step.",
          "Share the plan for correction. After the decision, compare the actual sequence with the forecast and record where the deal slowed or ended.",
        ],
        sources: [
          salesSkill("close-plan", "Anthropic · Close plan"),
          salesSkill("win-loss-review", "Anthropic · Win and loss analysis"),
        ],
      },
    ],
    resources: [
      {
        platform: "GitHub", author: "Anthropic", label: "Sales plugin for Claude", metric: "36 skills",
        note: "The complete skill list, with setup for uploaded files or connected sales tools.",
        href: "https://github.com/anthropics/knowledge-work-plugins/blob/main/sales/README.md",
      },
      {
        platform: "LinkedIn", author: "Yonathan Levy", label: "Nine sales skills in one graphic", metric: "340 reactions",
        note: "Levy’s visual index of Salesably’s tools for research, outreach and follow-up.",
        href: "https://www.linkedin.com/posts/yonathan-levy_these-9-claude-skills-cut-your-sales-prep-activity-7448323969016987648-Mc4y",
      },
      {
        platform: "Article", author: "Travis Bryant", label: "How a sales leader manages 4,000 accounts",
        note: "The daily account brief, Friday forecast and quarterly territory review at Anthropic.",
        href: "https://claude.com/resources/articles/how-an-anthropic-sales-leader-uses-claude-cowork-to-run-a-4-000-account-book",
      },
      {
        platform: "Reddit", author: "r/sales", label: "Where reps still check Claude’s work",
        note: "A discussion about moving from call recordings to customer emails and CRM updates.",
        href: "https://www.reddit.com/r/sales/comments/1xsrg62/claude_in_sales/",
      },
    ],
  },
  seo: {
    title: "Claude for SEO | Search Console and Site Audits",
    video: {
      id: "4IyJm1i__ag",
      duration: "1:08:15",
      title: "Inside a Claude Code SEO audit",
      description: "Jono Catliff walks through keyword research, page checks and saving a repeatable skill. Jump to Lighthouse to see the technical checks. Semrush sponsored this walkthrough.",
      moments: [
        { seconds: 606, label: "Semrush" },
        { seconds: 2752, label: "Lighthouse" },
        { seconds: 3062, label: "Save a skill" },
      ],
    },
    heading: "From lost clicks to a page update",
    chapters: [
      {
        question: "Which page lost the most search traffic?",
        answer: "Mateusz Makosiewicz of Ahrefs compares two Search Console exports in Claude Code. Rank pages by the number of clicks lost. Then check whether the drop affected the action the page was meant to drive.",
        comparison: [
          { label: "Search Console", text: "Which URLs lost clicks between the two periods?" },
          { label: "Analytics", text: "Did completed inquiries on those URLs fall too?" },
        ],
        steps: [
          "In Search Console, compare two complete periods of equal length. Keep the search type and filters consistent. For a seasonal page, check the same period last year.",
          "Give Claude the Pages data from both periods. Match rows by URL and rank the losses in clicks alongside changes in impressions, click-through rate and average position.",
          "Verify the biggest loss in Search Console. If you track inquiries, add an analytics export with matching URLs and dates. Check whether the same pages also lost inquiries.",
        ],
        sources: [
          { label: "Ahrefs · 35 uses for Claude Code", href: ahrefs },
          { label: "Google · Investigate traffic drops", href: "https://developers.google.com/search/docs/monitor-debug/debugging-search-traffic-drops" },
        ],
      },
      {
        question: "Which searches led to that page?",
        answer: "The founder of Agensi shares a weekly review of two exports, Queries and Pages. They give you two useful shortlists. Neither table tells you which search led to which URL.",
        steps: [
          "Filter the Search Console report to the affected URL and switch to Queries. Export the comparison again with that filter in place.",
          "Use Claude to group the losing queries by what the searcher wanted. Check whether the decline is concentrated in one group or spread across the page.",
          "For a query that appears to have moved, reverse the filter and inspect Pages. Confirm the URLs before deciding that two pages compete.",
        ],
        sources: [
          { label: "r/ClaudeAI · The two exports", href: "https://www.reddit.com/r/ClaudeAI/comments/1uslx3q/i_use_claude_to_analyse_my_google_search_console/" },
          { label: "Google · Page and query data", href: "https://developers.google.com/webmaster-tools/v1/how-tos/all-your-data" },
        ],
      },
      {
        question: "Is the problem visibility or click-through rate?",
        answer: "Google’s traffic diagnostics separate a fall in impressions from a change in how often a visible result earns a click. The distinction determines what to inspect next.",
        steps: [
          "Use Claude to separate pages that lost impressions from those with stable impressions. For the first group, compare demand in Google Trends and look for indexing problems across similar pages.",
          "If impressions held steady, check whether the mix of queries or ranking positions changed. A small shift near the top can cost many clicks.",
          "If position and query mix are also stable, inspect the live search result. Compare the title and snippet with what the page actually offers.",
        ],
        sources: [
          { label: "Google · Search performance report", href: "https://support.google.com/webmasters/answer/7576553?hl=en" },
          { label: "Google · Traffic patterns", href: "https://developers.google.com/search/docs/monitor-debug/debugging-search-traffic-drops" },
        ],
      },
      {
        question: "Which audit warnings are worth fixing?",
        answer: "Daniel Agrici’s Claude SEO plugin checks a page or an entire site. Daniel Foley Carter’s review of an earlier release questions how automated audits rank severity. Check a specific URL before accepting a sitewide recommendation.",
        steps: [
          "With the plugin installed in Claude Code, run /seo page followed by the affected URL. Pick a finding that could explain the traffic pattern you observed.",
          "Verify the finding against the actual page or a crawl. For a canonical warning, compare the declared destination with the URL you intended search engines to index.",
          "Check another URL using the same template. Keep isolated findings separate from issues that affect a group of valuable pages.",
        ],
        sources: [
          { label: "Daniel Agrici · Audit demos", href: seo + "/tree/main/screenshots" },
          { label: "Daniel Foley Carter · Audit critique", href: "https://www.linkedin.com/posts/daniel-foley-assertive_seo-activity-7464675966729179136-B4f1" },
        ],
      },
      {
        question: "Should I refresh an article or create a new one?",
        answer: "Ryan Law at Ahrefs separates updates from new articles. His team supplies the subject expertise early and reviews the result before publication. For an existing URL, the key question is whether the original reader’s task has changed.",
        steps: [
          "Have Claude compare the query group with the current article. Mark the sections that still answer the question and identify missing evidence, out-of-date instructions or broken internal links.",
          "If the task is unchanged, review a focused revision. If the searcher needs a different outcome, outline a separate page and decide where the existing article should link to it.",
          "Review the proposed differences before publishing. Record the date and URL, then revisit the same queries and pages over a comparable period.",
        ],
        sources: [
          { label: "Ryan Law · Content engineering at Ahrefs", href: "https://ahrefs.com/blog/how-i-do-content-engineering-with-claude-code/" },
          { label: "Agensi · Lessons from three deleted pages", href: "https://www.reddit.com/r/ClaudeCode/comments/1uvcik1/claude_as_my_seo_team_314k_clicks_45m_impressions/" },
        ],
      },
    ],
    resources: [
      {
        platform: "GitHub", author: "Daniel Agrici", label: "Claude SEO", metric: "36,216 stars",
        note: "A Claude Code plugin for page audits, technical checks, schema and site crawls.",
        href: seo,
      },
      {
        platform: "GitHub", author: "Amin Foroutan", label: "Google Search Console MCP", metric: "2,435 stars",
        note: "Compare date ranges directly in Claude with authorized access to a Search Console property.",
        href: "https://github.com/AminForou/mcp-gsc",
      },
      {
        platform: "LinkedIn", author: "Chris Long", label: "New content versus an update", metric: "817 reactions",
        note: "A visual breakdown of the inputs and outputs in Ryan Law’s editorial process.",
        href: "https://www.linkedin.com/posts/chris-long-marketing_eye-opening-seo-article-how-to-use-claude-activity-7455238375143460864-qKOf",
      },
      {
        platform: "Reddit", author: "r/SaaS", label: "A founder’s first three months of SEO",
        note: "The Agensi founder shares Search Console results and answers readers’ questions about the numbers.",
        href: "https://www.reddit.com/r/SaaS/comments/1tukbxt/15m_impressions_129k_clicks_in_3_months_my_entire/",
      },
    ],
  },
  marketing: {
    title: "Claude for Marketing | From Customer Research to Ads",
    video: {
      id: "fVUlrpaWNxg",
      duration: "58:41",
      title: "Does the landing page deliver on the ad?",
      description: "Greg Isenberg and James Dickerson build a campaign for a fictional agency in Claude Code. Follow the same offer from positioning to the landing page, then compare it with the finished ad.",
      moments: [
        { seconds: 588, label: "Positioning" },
        { seconds: 1727, label: "Landing page" },
        { seconds: 3287, label: "Finished ad" },
      ],
    },
    heading: "From customer research to a campaign",
    chapters: [
      {
        question: "Which customer problem belongs in the headline?",
        answer: "Corey Haines uses this example in his customer research skill. The first phrase gives a reader a situation they can picture. The second loses the detail that made the complaint useful.",
        comparison: [
          { label: "Customer language", text: "“We were drowning in spreadsheets”" },
          { label: "Marketing shorthand", text: "“manual process inefficiency”" },
        ],
        steps: [
          "Collect a small set of approved interviews, product reviews or sales notes from the same audience. Keep a source reference and the reason each customer was looking for help.",
          "Have Claude group the passages by problem. Check how many different customers raised each issue. Several quotes from one interview still represent one person.",
          "Compare the strongest theme with what your product can demonstrate. Keep an unusual comment as a research question until you have more evidence.",
        ],
        sources: [
          marketingSkill("customer-research", "Corey Haines · Customer research"),
          marketingSkill("product-marketing", "Corey Haines · Product positioning"),
        ],
      },
      {
        question: "How do I turn that insight into a campaign brief?",
        answer: "Anthropic’s marketing plugin connects audience, objective, channel and measurement. Its campaign brief gives the writer and the person running the campaign the same definition of success.",
        steps: [
          "Open the campaign planning skill in Anthropic’s Marketing plugin. Give Claude the audience, the situation that triggers a purchase and the evidence behind the offer. Flag claims that need approval.",
          "Choose one customer action and define how you will count it. If the goal is a qualified demo, document what makes a booking qualified.",
          "Trace the path from the first message through the landing page and follow-up. Check that each handoff has an owner and a destination.",
        ],
        sources: [
          { label: "Anthropic · Campaign planning", href: "https://github.com/anthropics/knowledge-work-plugins/tree/main/marketing" },
          { label: "Greg Isenberg and Jonathan Courtney · Campaign walkthrough", href: "https://www.youtube.com/watch?v=b1mjQIiH7r4&t=1372s" },
        ],
      },
      {
        question: "What changes between two ad versions?",
        answer: "At Anthropic, Austin Lau used Claude Code to adapt creative across Figma frames and prepare Google Ads copy for export. That production process also makes it easier to track which differences are intentional.",
        steps: [
          "Give Claude the approved offer, current creative and channel format requirements. Choose one difference to explore, such as the opening benefit.",
          "Separate message changes from format changes. Resizing the same ad for another placement does not give you a second message to test.",
          "Review the actual frames for cropped text and check character limits, links and claims in the export before uploading anything.",
        ],
        sources: [
          { label: "Austin Lau · Figma and Google Ads", href: "https://claude.com/resources/articles/how-anthropic-uses-claude-marketing" },
          marketingSkill("ad-creative", "Corey Haines · Ad creative"),
        ],
      },
      {
        question: "What should I check after someone clicks?",
        answer: "In the Isenberg and Dickerson demonstration, the landing page and the video ad are built at different points in the session. Viewing them together exposes any change in audience, promise or next step.",
        steps: [
          "Give Claude the ad copy and a screenshot of the first screen visitors see. Compare what the ad promises with what the page offers.",
          "Review the headline, supporting proof, button and form against that expectation. Check the destination yourself, including the confirmation screen.",
          "If clicks grow but qualified signups fall, inspect the path by campaign and device. Check the tracking and offer before declaring the creative a winner.",
        ],
        sources: [
          { label: "Landing page review · 28:47", href: "https://www.youtube.com/watch?v=fVUlrpaWNxg&t=1727s" },
          { label: "Finished creative · 54:47", href: "https://www.youtube.com/watch?v=fVUlrpaWNxg&t=3287s" },
        ],
      },
      {
        question: "When is there enough evidence to change the campaign?",
        answer: "Corey Haines’s testing skill asks what outcome the experiment was designed to measure. Ian Chan at Anthropic shows how to trace the figures in a weekly summary back to the underlying reports.",
        steps: [
          "Write down the primary measure, comparison window and stopping rule before the test starts. Check that both versions count the same customer action.",
          "Have Claude put spend, visits and qualified conversions alongside the rates. Trace a total back to its original report and check for duplicate events or mismatched dates.",
          "Separate a change worth investigating from a result strong enough to act on. If the sample is too small, record what evidence is still missing in the weekly review.",
        ],
        sources: [
          marketingSkill("ab-testing", "Corey Haines · A/B testing"),
          { label: "Ian Chan · Weekly reporting demo", href: "https://www.linkedin.com/posts/claude_how-the-anthropic-marketing-team-uses-claude-activity-7465491042264469504-bGWf" },
        ],
      },
    ],
    resources: [
      {
        platform: "LinkedIn", author: "Emilia Möller", label: "Nine marketing workflows and the tools behind them", metric: "1,120 reactions",
        note: "A visual guide to connecting Claude Code with tools such as Figma, Meta and Google Analytics.",
        href: "https://www.linkedin.com/posts/emilia-moller_stop-thinking-of-claude-code-as-a-developer-activity-7498358603704074240-2Nbl",
      },
      {
        platform: "GitHub", author: "Corey Haines", label: "Marketing Skills", metric: "67,028 stars",
        note: "Individual skills for customer interviews, positioning, copy, conversion reviews and experiments.",
        href: "https://github.com/coreyhaines31/marketingskills",
      },
      {
        platform: "LinkedIn", author: "Anthropic", label: "A weekly reporting routine in four panels", metric: "4,629 reactions",
        note: "Ian and Annabel share how they check source data, handle corrections and schedule the next report.",
        href: "https://www.linkedin.com/posts/claude_ian-and-annabel-work-in-marketing-operations-activity-7500244806254743552-yn6M",
      },
      {
        platform: "Reddit", author: "r/AskMarketing", label: "Which skills do marketers keep using?",
        note: "Practitioners discuss ad account conventions, brand context and the reports they run repeatedly.",
        href: "https://www.reddit.com/r/AskMarketing/comments/1u758dd/what_claude_skills_have_you_built_that_are/",
      },
    ],
  },
};
