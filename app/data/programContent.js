// Unique, factual copy for each public program page (/sat-math, /sat-live-prep-course, ...).
//
// Why this exists: every program page used to render the same template with ~100
// words of unique text, so Google treated them as near-duplicates and left some
// out of the index ("crawled, currently not indexed"). Each entry below gives the
// page its own intro, sections and FAQs. The FAQs are also emitted as FAQPage
// JSON-LD (see app/components/ProgramJsonLd.js) so answer engines can quote them.
//
// Keep this honest: exam facts are College Board's published Digital SAT format;
// anything about DSATGURU's own prices, dates, class sizes or results is NOT
// stated here - the copy sends readers to an advisor instead.

export const CONTACT_PHONE = '+1 329-239-8577'

export const PROGRAM_LINKS = [
  { slug: 'sat-bootcamp-courses', href: '/sat-bootcamp-courses', label: 'Live Bootcamp Course', blurb: 'Intensive, fast-paced live classes for students close to their test date.' },
  { slug: 'sat-live-prep-course', href: '/sat-live-prep-course', label: 'Live Prep Course', blurb: 'A complete step-by-step syllabus with regular live sessions and doubt-clearing.' },
  { slug: 'sat-individual-tutoring', href: '/sat-individual-tutoring', label: 'Individual Tutoring', blurb: 'One-on-one coaching built around your strengths, weaknesses and schedule.' },
  { slug: 'sat-math', href: '/sat-math', label: 'SAT Math', blurb: 'Algebra, advanced math, data analysis and geometry with step-by-step solutions.' },
  { slug: 'sat-reading-writing', href: '/sat-reading-writing', label: 'SAT Reading & Writing', blurb: 'Comprehension, grammar, vocabulary in context and evidence-based reasoning.' },
  { slug: 'sat-study-guide', href: '/sat-study-guide', label: 'SAT Study Guide', blurb: 'What to study, when to study it and how to track progress.' },
  { slug: 'free-sat-diagnostic-test', href: '/free-sat-diagnostic-test', label: 'Free Diagnostic Test', blurb: 'Find your starting level and the skills costing you the most points.' },
  { slug: 'free-sat-practice-test', href: '/free-sat-practice-test', label: 'Free Practice Test', blurb: 'Timed practice that builds pacing, stamina and accuracy.' },
  { slug: 'free-sat-mock-test', href: '/free-sat-mock-test', label: 'Free Mock Test', blurb: 'A full test-day rehearsal with a score projection.' },
]

export const programContent = {
  'sat-math': {
    crumb: 'SAT Math',
    intro: [
      'The Digital SAT Math section has 44 questions in two adaptive modules of 22 questions, with 35 minutes per module. A calculator is allowed on every question, and the Bluebook testing app includes a built-in Desmos graphing calculator. Most questions are multiple choice, and about one in four asks you to type in your own answer.',
      'This page explains what the section tests, how the questions are structured and how DSATGURU students prepare for it, so you know where to start.',
    ],
    sections: [
      {
        heading: 'What the Digital SAT Math section tests',
        body: 'College Board sorts every Math question into one of four content domains. The approximate share of the section is shown in brackets.',
        bullets: [
          'Algebra (about 35%): linear equations and inequalities in one variable, linear functions, and systems of two linear equations.',
          'Advanced Math (about 35%): equivalent expressions, quadratic and other nonlinear equations, and nonlinear functions.',
          'Problem-Solving and Data Analysis (about 15%): ratios, rates and percentages, units, statistics, probability, and reading data from tables and graphs.',
          'Geometry and Trigonometry (about 15%): area and volume, lines and angles, triangles, right-triangle trigonometry and circles.',
        ],
      },
      {
        heading: 'How to prepare for SAT Math',
        body: 'Steady, targeted practice beats random question sets. A routine that works for most students:',
        bullets: [
          'Take a timed diagnostic to see which domains cost you the most points.',
          'Practise one domain at a time with exam-style questions, and read every step-by-step solution, including the ones you got right.',
          'Learn the Desmos calculator early. Graphing an equation or a system often solves a question in seconds.',
          'Keep an error log. For each miss, note whether it was a concept gap, a careless slip or a timing problem.',
          'Move to timed modules once your accuracy is steady. You have roughly 95 seconds per question.',
        ],
      },
      {
        heading: 'How DSATGURU supports Math prep',
        body: 'Our Math program pairs exam-style practice questions with full step-by-step solutions, so every mistake turns into a lesson. After each test, the platform breaks your results down by topic and difficulty, which shows exactly what to practise next. Start with the free demo test to find your baseline, then add the question bank, live classes or one-on-one tutoring.',
      },
    ],
    faqs: [
      {
        question: 'How many questions are on the Digital SAT Math section?',
        answer: 'There are 44 questions, split across two modules of 22 questions, and you get 35 minutes per module. A few questions in each module are unscored pretest questions that College Board uses to try out future items, and you cannot tell which ones they are.',
      },
      {
        question: 'Can I use a calculator on the Digital SAT Math section?',
        answer: 'Yes. Unlike the old paper SAT, a calculator is allowed on every Math question. The Bluebook app includes a built-in Desmos graphing calculator, and you can also bring an approved handheld calculator.',
      },
      {
        question: 'What are student-produced response questions?',
        answer: 'They are Math questions with no answer choices. You work out the answer and type it into a box, for example a number or a fraction. About one in four Math questions uses this format, so you cannot always guess from the options.',
      },
      {
        question: 'Is the Digital SAT Math section adaptive?',
        answer: 'Yes. Your performance on the first module decides whether the second module is easier or harder. Doing well on module 1 gives you the harder second module, which has a higher score ceiling.',
      },
      {
        question: 'What is the best way to practise for SAT Math?',
        answer: 'Start with a timed diagnostic, practise by domain, review every solution and use the Desmos calculator. The free DSATGURU demo test shows your starting point, and you can build a weekly routine around your weakest domain.',
      },
    ],
  },

  'sat-reading-writing': {
    crumb: 'SAT Reading and Writing',
    intro: [
      'The Digital SAT Reading and Writing section has 54 questions in two adaptive modules of 27 questions, with 32 minutes per module. Each question comes with its own short passage of roughly 25 to 150 words, so there are no long reading passages and no separate Writing and Language test like on the old paper SAT.',
      'This page covers what the section tests, how to prepare for each question type and how DSATGURU students train for it.',
    ],
    sections: [
      {
        heading: 'What the Reading and Writing section tests',
        body: 'Every question belongs to one of four content domains. The approximate share of the section is shown in brackets.',
        bullets: [
          'Craft and Structure (about 28%): vocabulary in context, the purpose and structure of a text, and connections between two texts.',
          'Information and Ideas (about 26%): central ideas and details, using evidence to support a claim (including data in tables and graphs), and drawing inferences.',
          'Standard English Conventions (about 26%): sentence boundaries, punctuation, verb and pronoun agreement, and sentence structure.',
          'Expression of Ideas (about 20%): rhetorical synthesis, where you use a set of notes to meet a writing goal, and transitions between ideas.',
        ],
      },
      {
        heading: 'How to prepare for SAT Reading and Writing',
        body: 'Because passages are short, the skill is precision, not speed-reading. A routine that works for most students:',
        bullets: [
          'Read a little every day from varied sources such as science, history and literature, and summarise each text in one sentence.',
          'Learn the small set of punctuation and grammar rules that Conventions questions keep testing.',
          'Treat every answer as evidence-based. The correct choice must be supported by the text, not by what merely sounds right.',
          'Practise vocabulary in context instead of memorising long word lists.',
          'Time yourself in full modules. You have about 70 seconds per question.',
        ],
      },
      {
        heading: 'How DSATGURU supports Reading and Writing prep',
        body: 'Our Reading and Writing program focuses on comprehension, grammar, vocabulary in context and evidence-based reasoning. It includes strategies for each question type, targeted grammar and usage review, and timed drills that reflect the digital exam format. Your results show accuracy by skill, so you know whether the next week should go to Conventions or to Craft and Structure.',
      },
    ],
    faqs: [
      {
        question: 'How many questions are in the Digital SAT Reading and Writing section?',
        answer: 'There are 54 questions in two modules of 27 questions, with 32 minutes per module. As in Math, a few questions in each module are unscored pretest questions.',
      },
      {
        question: 'Are the Digital SAT reading passages long?',
        answer: 'No. Each question has its own short passage of about 25 to 150 words, followed by a single question. This is a big change from the paper SAT, which used long passages with sets of questions.',
      },
      {
        question: 'What grammar is tested on the Digital SAT?',
        answer: 'The Standard English Conventions questions test sentence boundaries (run-ons, fragments, commas, semicolons and colons), subject-verb and pronoun agreement, verb tense and modifier placement. A small set of rules covers most of these questions.',
      },
      {
        question: 'Is vocabulary a big part of Digital SAT Reading and Writing?',
        answer: 'Vocabulary appears as words-in-context questions, where you choose the word that best fits the sentence. The words are usually everyday academic words with more than one meaning, so context matters more than memorised word lists.',
      },
      {
        question: 'How do I improve my Reading and Writing score?',
        answer: 'Find your weakest domain with a diagnostic, learn the rules or strategies behind it, practise in timed modules and review every mistake. Always check that your answer is backed by the text before you select it.',
      },
    ],
  },

  'sat-study-guide': {
    crumb: 'SAT Study Guide',
    intro: [
      'A good SAT study guide answers three questions: what to study, when to study it and how to know it is working. This page gives a simple structure you can follow on your own, or alongside DSATGURU live classes, practice tests and the question bank.',
      'The guide below covers both Digital SAT sections, Reading and Writing and Math, and works whether you have six weeks or six months.',
    ],
    sections: [
      {
        heading: 'A six-step Digital SAT study guide',
        body: 'Follow the steps in order, and repeat steps 4 to 6 until test day.',
        bullets: [
          'Step 1 - Take a diagnostic. A timed test shows your starting score and the skills costing you the most points.',
          'Step 2 - Set a target score. Check the middle 50% score range of the colleges on your list and work backwards from it.',
          'Step 3 - Build a weekly plan. Most students do well with one to two hours on weekdays and a longer session on weekends.',
          'Step 4 - Practise by domain. Spend each week on the one or two domains that matter most, using exam-style questions with explanations.',
          'Step 5 - Take full-length tests under real timing. Do one every week or two as the exam gets closer.',
          'Step 6 - Review every mistake. Keep an error log and revisit it weekly.',
        ],
      },
      {
        heading: 'What to study',
        body: 'The Digital SAT has two sections, each split into two adaptive modules. Read the detailed guides for each one: SAT Math covers Algebra, Advanced Math, Problem-Solving and Data Analysis, and Geometry and Trigonometry. SAT Reading and Writing covers Craft and Structure, Information and Ideas, Standard English Conventions, and Expression of Ideas.',
      },
      {
        heading: 'Using DSATGURU with this guide',
        body: 'This study guide is designed to work with our live courses and tests. It gives a week-by-week breakdown of topics and practice, and the platform tracks your progress against clear milestones. If you prefer a ready-made schedule, our blog has an 8-week Digital SAT study plan for busy students.',
      },
    ],
    faqs: [
      {
        question: 'How long should I study for the Digital SAT?',
        answer: 'Many students plan eight to twelve weeks, but the right length depends on your starting score and your target. Our blog has an 8-week study plan for busy students that you can stretch or compress to fit your test date.',
      },
      {
        question: 'How many hours a week should I study for the SAT?',
        answer: 'A common routine is about one to one and a half hours on weekdays and two to three hours on weekends. Consistency matters more than long, irregular sessions.',
      },
      {
        question: 'Should I take a diagnostic test before I start studying?',
        answer: 'Yes. A diagnostic shows your baseline and your weakest skills, so you can spend time where it improves your score. Repeat it after four to six weeks to measure progress.',
      },
      {
        question: 'What is a good SAT score?',
        answer: 'It depends on your goals. SAT scores run from 400 to 1600, and the best target is the middle 50% range for the colleges you are applying to, which each college publishes.',
      },
      {
        question: 'Can I retake the SAT to improve my score?',
        answer: 'Yes, you can take the SAT more than once. Many colleges consider your best results across sittings, but policies differ, so check the score policy of each college on your list.',
      },
    ],
  },

  'free-sat-diagnostic-test': {
    crumb: 'Free SAT Diagnostic Test',
    intro: [
      'A diagnostic test is the best first step in Digital SAT preparation. It shows your current level in Math and in Reading and Writing and, more usefully, which skills cost you the most points, so your study time goes where it counts.',
      'The DSATGURU diagnostic is adaptive-style and aligned with official exam patterns, and it turns your answers into a skill-by-skill breakdown and a suggested roadmap.',
    ],
    sections: [
      {
        heading: 'What the diagnostic shows you',
        body: 'When you finish, you get more than a single score:',
        bullets: [
          'A detailed score breakdown across the key skill areas in both sections.',
          'Your strongest and weakest skills, so you can see where the easy points are.',
          'Personalised study plan recommendations based on your performance.',
        ],
      },
      {
        heading: 'How to take the diagnostic',
        body: 'The diagnostic only helps if it reflects your real level. For a reliable result:',
        bullets: [
          'Take it in a quiet place in one sitting, with the timer running.',
          'Do not look up answers or use tools you would not have on test day.',
          'Do not skip questions you find hard. Make your best attempt on each one.',
          'Review every question afterwards, including the ones you answered correctly.',
        ],
      },
      {
        heading: 'What to do after the diagnostic',
        body: 'Pick your target score, then build your plan around your weakest skills. The SAT study guide shows how to set weekly goals, the Math and Reading and Writing guides explain each domain, and a live course or one-on-one tutoring can add structure. Retake a diagnostic after four to six weeks to measure progress.',
      },
    ],
    faqs: [
      {
        question: 'What is a diagnostic SAT test?',
        answer: 'A diagnostic SAT test is a practice test taken at the start of your preparation to find your current level and the specific skills that need work. The results guide your study plan.',
      },
      {
        question: 'How is a diagnostic different from a practice test or a mock test?',
        answer: 'A diagnostic is designed to find gaps, so it is taken before you study. A practice test builds skills, pacing and stamina. A mock test is a full test-day rehearsal taken near the end of your preparation.',
      },
      {
        question: 'How accurate is a diagnostic test score?',
        answer: 'Treat it as a starting estimate, not a prediction. Your focus on the day and the questions you receive can move the result. Only the official SAT from College Board gives an official score.',
      },
      {
        question: 'When should I take the diagnostic test?',
        answer: 'Take it before you begin studying, so you have an honest baseline. Then repeat it after four to six weeks to check that your plan is working.',
      },
      {
        question: 'What should I do after my diagnostic results?',
        answer: 'Set a target score, rank your skills from weakest to strongest and spend most of your study time on the weakest ones. A weekly plan and a regular timed practice test keep you on track.',
      },
    ],
  },

  'free-sat-practice-test': {
    crumb: 'Free SAT Practice Test',
    intro: [
      'Practice tests build the two things content knowledge cannot: pacing and stamina. DSATGURU practice tests replicate the timing, interface and difficulty of the real Digital SAT, then show where your points are being lost.',
      'Used well, a practice test is a learning tool. Most of the improvement comes from how you review it afterwards.',
    ],
    sections: [
      {
        heading: 'What you get from a DSATGURU practice test',
        body: 'Each practice test is built to feel like the real exam:',
        bullets: [
          'Timed assessments with a realistic distribution of question types.',
          'Performance analytics across sections and question types.',
          'Familiarity with the digital format, which reduces test-day anxiety.',
        ],
      },
      {
        heading: 'How to get the most from a practice test',
        body: 'The score matters less than what you do next.',
        bullets: [
          'Take the test timed and in one sitting, with your phone away.',
          'Review every question, including correct answers you guessed.',
          'Sort each mistake into a concept gap, a careless error or a timing problem.',
          'Redo the questions you missed after a day or two, without looking at the solution.',
          'Space full tests one to two weeks apart so you have time to fix what they reveal.',
        ],
      },
      {
        heading: 'Use official tests alongside ours',
        body: 'College Board also offers free official full-length practice tests inside its Bluebook app. Using both gives you the official question style plus DSATGURU analytics that break your results down by skill and difficulty.',
      },
    ],
    faqs: [
      {
        question: 'How many practice tests should I take before the SAT?',
        answer: 'Many students take four to six full-length tests, spread over several weeks, with focused study between them. Quality of review matters more than the number of tests.',
      },
      {
        question: 'Should I time myself on SAT practice tests?',
        answer: 'Yes, once you are comfortable with the content. Timing is a skill. The Digital SAT gives you roughly 70 seconds per Reading and Writing question and 95 seconds per Math question.',
      },
      {
        question: 'How should I review a practice test?',
        answer: 'Go through every question, read the explanation, and record why you missed it. Then redo missed questions a day or two later and track which skills keep coming up.',
      },
      {
        question: 'Is the real Digital SAT adaptive?',
        answer: 'Yes. Each section has two modules, and your performance in the first module decides whether the second is easier or harder. DSATGURU includes adaptive-style tests so you can get used to this format.',
      },
      {
        question: 'Are the official Bluebook practice tests worth taking too?',
        answer: 'Yes. College Board provides free full-length practice tests in the Bluebook app, which is also the app you use on test day. Use them alongside DSATGURU tests for official question style and detailed analytics.',
      },
    ],
  },

  'free-sat-mock-test': {
    crumb: 'Free SAT Mock Test',
    intro: [
      'A mock test is a dress rehearsal for exam day. It is a full-length, timed test taken under test-like conditions, and the best way to find out whether your preparation will hold up on the real date.',
      'DSATGURU mock tests simulate the testing experience, estimate your potential official score and give a detailed review so you can fix the last few weak spots.',
    ],
    sections: [
      {
        heading: 'What a mock test gives you',
        body: 'A mock test shows how you perform when everything counts:',
        bullets: [
          'A realistic test-day environment and timing.',
          'A score projection that estimates your potential official score.',
          'A detailed review that highlights the last-mile improvements worth making.',
        ],
      },
      {
        heading: 'How to simulate test day',
        body: 'The more the mock feels like the real thing, the more it teaches you.',
        bullets: [
          'Take it at the same time of day as your real test.',
          'Work in a quiet place with your phone out of reach.',
          'Do Reading and Writing first, take a 10-minute break, then do Math, as on the real test.',
          'Do not pause the clock, and use only tools you will be allowed on test day, such as the Desmos calculator.',
        ],
      },
      {
        heading: 'After the mock test',
        body: 'Review within a day while the questions are fresh. Compare the projected score with your target, pick the top two skills to fix and schedule short, focused practice on them. Avoid taking a full mock in the last two days before the exam, and rest instead.',
      },
    ],
    faqs: [
      {
        question: 'How is a mock test different from a practice test?',
        answer: 'A practice test builds skills and pacing and can be taken in parts. A mock test is a full test-day simulation taken in one sitting, usually near the end of your preparation, to check readiness.',
      },
      {
        question: 'How accurate is a mock test score projection?',
        answer: 'It is a useful estimate, not a guarantee. Treat it as a range and look at the trend across several mocks. Your official score comes only from the real SAT administered by College Board.',
      },
      {
        question: 'How many mock tests should I take?',
        answer: 'Two to four full mocks, spaced out in the last month or two before your test, is a common approach. Leave enough time between them to review and fix what they reveal.',
      },
      {
        question: 'What should I do the day before the SAT?',
        answer: 'Do light review only, charge your device, make sure the Bluebook app is installed and working, check your admission ticket and ID, and get a good night of sleep.',
      },
      {
        question: 'What if my mock test score is lower than my target?',
        answer: 'Use the review to find the two or three skills costing the most points, practise them for a week or two and take another mock. Score gaps usually close through focused review, not extra tests alone.',
      },
    ],
  },

  'sat-bootcamp-courses': {
    crumb: 'SAT Live Bootcamp',
    intro: [
      'The DSATGURU Digital SAT Live Bootcamp is a short, intensive program for students who want fast, focused score improvement, usually because the test date is close. Instruction is live and online, on a structured daily or weekly schedule, with targeted practice on the skills that move your score the most.',
    ],
    sections: [
      {
        heading: 'Who the bootcamp is for',
        body: 'The bootcamp works best for students who want structure and momentum in a short time:',
        bullets: [
          'Students preparing close to their test date.',
          'Students who have already started preparing and want a focused final push.',
          'Students with a school break, such as summer, who can concentrate on SAT prep.',
          'Students who study best with a clear schedule and deadlines.',
        ],
      },
      {
        heading: 'What the bootcamp covers',
        body: 'The program concentrates on the skills and strategies that raise your score.',
        bullets: [
          'Live instruction for both Reading and Writing and Math.',
          'Targeted practice and review of your mistakes.',
          'Timed drills and tests that match the digital exam format.',
          'Clear next steps after every session so you always know what to practise.',
        ],
      },
      {
        heading: 'Bootcamp, live prep course or tutoring?',
        body: 'The bootcamp is the shortest and most intense option. The live prep course follows a complete step-by-step syllabus across all exam domains at a steadier pace, which suits students with more time. Individual tutoring is one-on-one and fully customised to your strengths and weaknesses. If you are unsure, take the free demo test and talk to an advisor.',
      },
    ],
    faqs: [
      {
        question: 'Is the DSATGURU SAT bootcamp online?',
        answer: 'Yes. The bootcamp is delivered through live online classes, so you can join from anywhere.',
      },
      {
        question: 'How long is the SAT bootcamp and when does it start?',
        answer: 'Schedules vary by batch. Contact our advisors by phone or WhatsApp on +1 329-239-8577, or use the contact page, for current dates, schedule and fees.',
      },
      {
        question: 'Is the bootcamp right if my SAT date is close?',
        answer: 'Yes, the bootcamp is designed for students preparing close to a test date. It focuses on the highest-impact skills and strategies so you can improve quickly.',
      },
      {
        question: 'Should I take a test before joining the bootcamp?',
        answer: 'It is not required, but we recommend the free DSATGURU demo test first so you know your starting point and which sections need the most work.',
      },
      {
        question: 'What if I need more personal attention than a group class gives?',
        answer: 'Our one-on-one tutoring is built around your own strengths, weaknesses and schedule. Many students compare it with the bootcamp before choosing, and an advisor can help you decide.',
      },
      {
        question: 'Are the bootcamp classes recorded?',
        answer: 'Yes. Live classes are recorded and available for review until your access period ends, so you can revisit concepts or make up a session you missed.',
      },
      {
        question: 'How long do I have access to the bootcamp materials?',
        answer: 'For the SAT Bootcamp, you have access to all course materials, including full-length SAT practice tests and recorded classes, for 3 months from your start date.',
      },
      {
        question: 'Can I switch to a different plan later?',
        answer: 'Yes. You can upgrade your plan at any time, and the amount you have already paid is credited toward the new plan. Contact our customer support team to arrange the change.',
      },
    ],
  },

  'sat-live-prep-course': {
    crumb: 'SAT Live Prep Course',
    intro: [
      'The DSATGURU Digital SAT Live Prep Course is a complete, guided program: a step-by-step syllabus covering every exam domain, taught in regular live online sessions where you can ask questions and get your doubts cleared. It is built for students who want structure from the fundamentals through to test-taking strategy.',
    ],
    sections: [
      {
        heading: 'What you will learn',
        body: 'The syllabus follows the structure of the Digital SAT, so every topic you study maps to the real exam.',
        bullets: [
          'Reading and Writing: Craft and Structure, Information and Ideas, Standard English Conventions, and Expression of Ideas.',
          'Math: Algebra, Advanced Math, Problem-Solving and Data Analysis, and Geometry and Trigonometry.',
          'Test strategy: pacing, the adaptive two-module format and using the built-in Desmos calculator.',
        ],
      },
      {
        heading: 'How the course works',
        body: 'The course combines teaching with practice and feedback:',
        bullets: [
          'Regular live, interactive sessions with expert instructors.',
          'A step-by-step syllabus that builds fundamentals before strategy.',
          'Doubt-clearing support, so questions do not pile up.',
          'Practice and tests with analytics that show your progress by skill.',
        ],
      },
      {
        heading: 'Who should choose the live prep course',
        body: 'It suits students who have a couple of months or more before their test, want a complete guided path and prefer learning in a live class. If your test is only weeks away, the bootcamp is more intensive. If you want lessons tailored entirely to you, choose individual tutoring.',
      },
    ],
    faqs: [
      {
        question: 'What topics does the live prep course cover?',
        answer: 'It covers all four Reading and Writing domains and all four Math domains tested on the Digital SAT, plus test-taking strategy such as pacing and using the Desmos calculator.',
      },
      {
        question: 'Can I ask questions during the live classes?',
        answer: 'Yes. Sessions are live and interactive, and the course includes doubt-clearing support so you can resolve questions as they come up.',
      },
      {
        question: 'How is the live prep course different from the bootcamp?',
        answer: 'The live prep course is a complete syllabus at a steady pace, designed for students with more time. The bootcamp is shorter and more intensive, designed for students close to the test date.',
      },
      {
        question: 'Do I need SAT experience before joining?',
        answer: 'No. The syllabus builds from the fundamentals, so you can join whether you are starting from scratch or already have a score you want to improve.',
      },
      {
        question: 'How do I enrol and what does it cost?',
        answer: 'Contact our advisors by phone or WhatsApp on +1 329-239-8577, or through the contact page, for current batch dates and fees. You can also try the free demo test first.',
      },
      {
        question: 'Are the live classes recorded?',
        answer: 'Yes. Live classes are recorded and available for review until your access period ends, so you can revisit concepts or make up a session you missed.',
      },
      {
        question: 'How long do I have access to the live prep course materials?',
        answer: 'For the Live SAT Prep course, you have access to all course materials, including full-length SAT practice tests and recorded classes, for 3 months from your start date. The Ultimate SAT Prep Package includes 4 months of access to the complete platform and all recorded sessions.',
      },
      {
        question: 'Can I upgrade or switch plans later?',
        answer: 'Yes. You can upgrade your plan at any time, and the amount you have already paid is credited toward the new plan. Contact our customer support team to arrange the change.',
      },
    ],
  },

  'sat-individual-tutoring': {
    crumb: 'SAT Individual Tutoring',
    intro: [
      'DSATGURU Individual Tutoring gives you one-on-one coaching with an expert instructor. Lessons are built around your own strengths, weaknesses and target score, with flexible scheduling, so no time is spent on material you have already mastered.',
    ],
    sections: [
      {
        heading: 'How one-on-one tutoring works',
        body: 'Every plan starts from where you are today:',
        bullets: [
          'A plan that starts from your current level, your goals and your test date.',
          'A tailored lesson plan with pacing and focus areas customised to you.',
          'One-on-one sessions with an expert instructor, at times that fit your schedule.',
          'A plan that can change as you improve, so lessons stay focused on what you need next.',
        ],
      },
      {
        heading: 'Who benefits most from individual tutoring',
        body: 'Personal coaching is the best fit when a group class is not enough:',
        bullets: [
          'Students with a specific weak area, such as grammar rules or algebra.',
          'Students aiming for a high target score who need advanced strategy.',
          'Students with a busy or unusual schedule who need flexible timing.',
          'Students whose score has stalled and who need a fresh diagnosis.',
          'Students who learn best with personal attention.',
        ],
      },
      {
        heading: 'Tutoring compared with group classes',
        body: 'In a group class, the pace is set for the whole class. With one-on-one tutoring, the pace and content are set for you, and you can spend a full session on a single topic if that is what you need. Many students combine tutoring with practice tests and, if they want more structure, a live course.',
      },
    ],
    faqs: [
      {
        question: 'What does a one-on-one SAT tutoring session cover?',
        answer: 'Each session focuses on your priorities: teaching a skill, working through exam-style questions, reviewing mistakes or practising pacing. The plan is tailored to your strengths, weaknesses and target score.',
      },
      {
        question: 'Can tutoring focus on only Math or only Reading and Writing?',
        answer: 'Yes. Pacing and focus areas are fully customised, so lessons can concentrate on one section or one domain if that is where your score can improve most.',
      },
      {
        question: 'How are tutoring sessions scheduled?',
        answer: 'Scheduling is flexible and built around your availability. Contact our advisors by phone or WhatsApp on +1 329-239-8577, or use the contact page, to discuss times and fees.',
      },
      {
        question: 'Can I combine tutoring with a live course?',
        answer: 'Yes. Many students use a live course for structure and add tutoring for weak areas. An advisor can recommend a combination based on your diagnostic results and test date.',
      },
      {
        question: 'How do I start with SAT tutoring?',
        answer: 'Take the free demo test to see your starting point, then talk to an advisor about the right tutor and plan for your target score. You can reach us by phone or WhatsApp on +1 329-239-8577.',
      },
    ],
  },

  'demo-test': {
    crumb: 'Free DSAT Demo Test',
    intro: [
      'The DSATGURU demo test lets you experience the Digital SAT testing interface for free before you commit to any prep. It has a Math module and a Reading and Writing module, is scored instantly and ends with a full review that explains each answer.',
    ],
    sections: [
      {
        heading: 'What the free demo test includes',
        body: 'The demo is built to feel like the real Bluebook test:',
        bullets: [
          'A realistic Digital SAT interface with a timer, question navigator and mark-for-review.',
          'A scaled score from 200 to 800 for each section.',
          'A full review with explanations for every question.',
          'Personalised course recommendations based on your result.',
        ],
      },
      {
        heading: 'Who the demo test is for',
        body: 'It suits any student who wants to see the Digital SAT format or find a starting point: students new to the SAT, students switching from the paper SAT, and parents who want to see what the test looks like before choosing a program.',
      },
      {
        heading: 'What to do after the demo test',
        body: 'Use your section scores and the review to find your weakest skills. Then take the longer free diagnostic, practice and mock tests, follow the SAT study guide, or talk to an advisor about a live course or one-on-one tutoring.',
      },
    ],
    faqs: [
      {
        question: 'Is the DSAT demo test really free?',
        answer: 'Yes. The DSATGURU demo test is free, and there is no signup or payment required to take it. You enter your name and email to begin.',
      },
      {
        question: 'How is the demo test scored?',
        answer: 'You receive a scaled score from 200 to 800 for each section, the same scale the real Digital SAT uses, followed by a review with explanations for each question.',
      },
      {
        question: 'How long does the demo test take?',
        answer: 'Each of the two modules is timed. The number of questions and the minutes for each module are shown on this page before you start.',
      },
      {
        question: 'Is the demo test the same as the real Digital SAT?',
        answer: 'It copies the interface and question format, but it is shorter than the full exam, and only the official SAT from College Board produces an official score.',
      },
      {
        question: 'What should I do after the demo test?',
        answer: 'Review the explanations, note your weakest skills and plan your next step: a longer diagnostic or practice test, the SAT study guide, or a conversation with a DSATGURU advisor.',
      },
    ],
  },
}
