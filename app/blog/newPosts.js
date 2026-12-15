// Blog posts added Dec 2026 for search and answer-engine coverage. They use the same
// shape as app/blog/data.js and are spread in front of the older posts there.
//
// Facts here are limited to College Board's published Digital SAT format (Bluebook
// app, two adaptive modules per section, 400-1600 scale). Anything that changes
// by test date or by college (dates, fees, score policies) is deliberately left to
// the official source instead of being stated.

export const newPosts = [
  {
    slug: 'what-is-the-dsat',
    title: 'What Is the DSAT? Digital SAT Format, Sections, Timing and Scoring',
    metaTitle: 'What Is the DSAT? Full Form, Format and Scoring',
    metaDescription:
      'DSAT means the Digital SAT: a 98-question adaptive test, 2 hours 14 minutes long, scored 400-1600. See the sections, timing, question types and next steps.',
    category: 'Exam Basics',
    readingTime: '5 min read',
    date: 'Dec 15, 2026',
    author: 'DSATGURU Academic Team',
    image: '/b5.png',
    imageAlt: 'Study desk with a laptop, weekly planner and notebooks for Digital SAT preparation',
    badgeColor: 'bg-amber-100 text-amber-700',
    thumbnailTone: 'from-amber-500 via-orange-500 to-red-500',
    summary:
      'DSAT means the Digital SAT. The format in plain words: two adaptive sections, 98 questions, 2 hours 14 minutes of testing and a score from 400 to 1600.',
    heroText:
      'DSAT is the short name many students and tutors use for the Digital SAT, the version of the SAT you take on a laptop or tablet. It has two sections, Reading and Writing and Math, with 98 questions in 2 hours and 14 minutes, and it is scored from 400 to 1600.',
    sections: [
      {
        heading: 'What does DSAT stand for?',
        body: 'DSAT stands for Digital SAT. College Board, which makes the test, simply calls it the SAT. The letters SAT once stood for Scholastic Aptitude Test, but today SAT is the name of the test and no longer an abbreviation. Students outside the United States have taken the digital version since March 2023, and students in the United States since March 2024.',
      },
      {
        heading: 'DSAT format at a glance',
        body: 'The test has two sections, and each section is split into two timed modules.',
        bullets: [
          'Reading and Writing: 54 questions in 64 minutes (two modules of 27 questions, 32 minutes each)',
          'Break: 10 minutes',
          'Math: 44 questions in 70 minutes (two modules of 22 questions, 35 minutes each)',
          'Total: 98 questions in 2 hours and 14 minutes, not counting the break',
          'Score: 400 to 1600',
        ],
      },
      {
        heading: 'How the adaptive modules work',
        body: 'Each section starts with a first module that mixes easy, medium and hard questions. How you do on it decides whether your second module is easier or harder. The harder second module is the one that leads to the highest scores, so accuracy in the first module matters.',
      },
      {
        heading: 'What the Reading and Writing section tests',
        body: 'Each question has its own short passage or pair of passages, from about 25 to 150 words, so there are no long reading passages. All questions are multiple choice and cover four areas.',
        bullets: [
          'Craft and Structure: words in context, text structure and purpose, links between two texts',
          'Information and Ideas: central ideas, evidence from text and data, inferences',
          'Standard English Conventions: sentence boundaries, punctuation and grammar',
          'Expression of Ideas: transitions and using notes to meet a writing goal',
        ],
      },
      {
        heading: 'What the Math section tests',
        body: 'Most Math questions are multiple choice, and about one in four asks you to type in your own answer. You can use a calculator on every question, and the testing app includes a Desmos graphing calculator.',
        bullets: [
          'Algebra: linear equations, inequalities and systems',
          'Advanced Math: quadratic, exponential and other nonlinear functions',
          'Problem-Solving and Data Analysis: ratios, percentages, probability and statistics',
          'Geometry and Trigonometry: area, volume, angles, triangles, circles and right-triangle trigonometry',
        ],
      },
      {
        heading: 'How DSAT scoring works',
        body: 'You get a Reading and Writing score and a Math score, each from 200 to 800, which add up to your total. Wrong answers do not lose points, so answer every question. A few questions in each module are unscored pretest questions that College Board is trying out, and you cannot tell which ones they are.',
      },
      {
        heading: 'Where you take the DSAT',
        body: 'You take it in the College Board Bluebook app at a test center or at your school, not at home. You need a supported laptop or tablet, either your own or one from your school. Test dates, fees, supported devices and registration rules are on the College Board website and can change, so check them there.',
      },
      {
        heading: 'How to start preparing',
        body: 'Begin by finding your starting point, then work on the areas where you lose the most points.',
        bullets: [
          'Take a diagnostic or demo test to see your level. The DSATGURU demo test is free and needs no account.',
          'Take a full official practice test in the Bluebook app to see the real format.',
          'Write down every missed question and why you missed it.',
          'Practise your weakest skills first, then move to timed modules.',
        ],
      },
    ],
    keyTakeaways: [
      'DSAT means the Digital SAT, which College Board calls the SAT.',
      'Two sections and four modules: 98 questions in 2 hours 14 minutes, plus a 10-minute break.',
      'The second module of each section is easier or harder depending on the first.',
      'Scores run from 400 to 1600, with no penalty for wrong answers.',
    ],
    faqs: [
      {
        question: 'What is the full form of DSAT?',
        answer: 'DSAT is short for Digital SAT. College Board simply calls the test the SAT.',
      },
      {
        question: 'Is the DSAT different from the SAT?',
        answer: 'No. DSAT is another name for the current SAT, which is digital and replaced the paper SAT.',
      },
      {
        question: 'How long is the DSAT?',
        answer:
          'The testing time is 2 hours and 14 minutes: 64 minutes for Reading and Writing and 70 minutes for Math, plus a 10-minute break.',
      },
      {
        question: 'How many questions are on the DSAT?',
        answer: 'There are 98 questions: 54 in Reading and Writing and 44 in Math.',
      },
      {
        question: 'Can I take the DSAT at home?',
        answer: 'No. You take it in the Bluebook app at a test center or at your school.',
      },
      {
        question: 'What is a good DSAT score?',
        answer:
          'It depends on the colleges you are applying to. Look up the middle 50% score range of each one and aim for it.',
      },
    ],
  },

  {
    slug: 'digital-sat-scoring-explained',
    title: 'Digital SAT Scoring Explained: How Your 400-1600 Score Is Calculated',
    metaTitle: 'Digital SAT Scoring Explained: How the 400-1600 Score Works',
    metaDescription:
      'How Digital SAT scoring works: the 400-1600 scale, adaptive modules, why guessing is safe, and how to turn your score report into a study plan.',
    category: 'Exam Basics',
    readingTime: '7 min read',
    date: 'Dec 15, 2026',
    author: 'DSATGURU Academic Team',
    image: '/b22.png',
    imageAlt: 'Student reviewing a Digital SAT score report on a laptop',
    badgeColor: 'bg-amber-100 text-amber-700',
    thumbnailTone: 'from-amber-500 via-orange-500 to-red-500',
    summary:
      'How Digital SAT scoring works: the 400-1600 scale, adaptive modules, why guessing is safe, and how to turn your score report into a study plan.',
    heroText:
      'Many students finish a practice test, count their correct answers and wonder why the score does not match a simple percentage. The Digital SAT does not score that way. This guide explains the score scale, how the adaptive modules affect your result and what to do with your score report.',
    sections: [
      {
        heading: 'The Digital SAT score scale',
        body: 'Your total score runs from 400 to 1600. It is the sum of two section scores, each from 200 to 800: one for Reading and Writing and one for Math. Section scores are reported in steps of 10, so you will see scores such as 640 or 710.',
        bullets: [
          'Reading and Writing: 200 to 800',
          'Math: 200 to 800',
          'Total score: 400 to 1600',
        ],
      },
      {
        heading: 'How the adaptive modules affect your score',
        body: 'Each section has two modules. The first module has questions of mixed difficulty. How you do on it decides whether your second module is easier or harder.',
        bullets: [
          'If you do well on module 1, you get a harder module 2, which gives you access to the highest scores.',
          'If you struggle on module 1, you get an easier module 2, which has a lower score ceiling.',
          'Because stronger students get the harder second module, a tough module 2 is often a good sign, not a bad one.',
        ],
      },
      {
        heading: 'Why your score is not just the number correct',
        body: 'The Digital SAT is scored with a statistical model that considers which questions you answered correctly and how difficult they were. That is why there is no single raw-to-scaled conversion table like the old paper test, and why two students with the same number correct can receive different scores. Each module also contains a few unscored pretest questions that College Board uses to test future items. You cannot tell which ones they are, so treat every question as if it counts.',
      },
      {
        heading: 'Is there a penalty for guessing?',
        body: 'No. Wrong answers do not lose points. Never leave a question blank: if you are running out of time, make your best guess. Use the flag feature to mark hard questions, answer everything on your first pass, and return to flagged questions if time remains.',
      },
      {
        heading: 'What score should you aim for?',
        body: 'There is no single good score. The best target is the middle 50% score range for the colleges you are applying to, which each college publishes. Work backwards from that range to a section target, then decide how many points you need to gain in Math and in Reading and Writing.',
      },
      {
        heading: 'Turning your score report into a study plan',
        body: 'Your score report breaks performance down by content area, so use it to spend time where points are lost.',
        bullets: [
          'Find the weakest content area in each section.',
          'Practise those skills in untimed sets first, then in timed modules.',
          'Retake a full practice test after two to four weeks to measure progress.',
          'Keep an error log of concept gaps, careless errors and timing problems.',
        ],
      },
      {
        heading: 'A worked example: from a diagnostic to a target',
        body: 'The numbers here are only an illustration. Suppose a diagnostic test gives you 560 in Reading and Writing and 540 in Math, a total of 1100, and the middle 50% range of your colleges is 1250 to 1400. A target of 1300 means finding 200 points. If Math has more room to grow, you might plan for 80 more points in Reading and Writing and 120 in Math, then check your progress with a timed practice test every few weeks and adjust the plan.',
      },
      {
        heading: 'Superscoring and when scores arrive',
        body: 'Many colleges superscore the SAT, which means they combine your best Reading and Writing score and your best Math score from different test dates. Others look only at your best single sitting, and some are test-optional. Check each college\'s admissions page before you decide how many times to take the test. Scores usually arrive within a couple of weeks, and College Board publishes the release date for each test date.',
      },
      {
        heading: 'Practice scores compared with real scores',
        body: 'Official practice tests in the Bluebook app are the closest guide to your real score because they use the same adaptive format. Other practice tests are useful for training but may score differently. Do not react to a single result: look at the trend across your last few tests, and note whether you reached the harder second module.',
      },
    ],
    keyTakeaways: [
      'The total score is 400 to 1600, built from two section scores of 200 to 800.',
      'Module 1 performance decides whether module 2 is easier or harder, so protect your accuracy early.',
      'Scores come from question difficulty as well as the number correct, so there is no fixed raw-score table.',
      'There is no penalty for wrong answers. Always answer every question.',
      'Aim for the middle 50% range of your target colleges, then plan backwards.',
    ],
    faqs: [
      {
        question: 'How is the Digital SAT scored?',
        answer:
          'You receive a Reading and Writing score and a Math score, each from 200 to 800, which add up to a total from 400 to 1600. The scores take into account how many questions you answered correctly and how difficult they were.',
      },
      {
        question: 'Is there a penalty for guessing on the Digital SAT?',
        answer:
          'No. Incorrect answers do not reduce your score, so you should answer every question, even if you have to guess.',
      },
      {
        question: 'Does a harder second module mean I did badly?',
        answer:
          'Usually the opposite. The harder second module goes to students who did well on module 1, and it allows the highest scores.',
      },
      {
        question: 'What is a good SAT score?',
        answer:
          'It depends on your goals. Check the middle 50% score range published by each college on your list and use that as your target.',
      },
      {
        question: 'How long does it take to get SAT scores?',
        answer:
          'Usually within a couple of weeks after the test date. College Board publishes the score release date for each test date.',
      },
      {
        question: 'Why does my practice test score not match the number of questions I got right?',
        answer:
          'The Digital SAT is scored using question difficulty as well as the number correct, so a simple percentage does not predict the scaled score. Use practice test scores as estimates and focus on the trend over several tests.',
      },
    ],
  },

  {
    slug: 'desmos-calculator-sat-math-tips',
    title: 'Desmos on the Digital SAT: 7 Ways It Saves Time on Math',
    metaTitle: 'Desmos on the Digital SAT: 7 Time-Saving Math Tips',
    metaDescription:
      'Learn 7 ways to use the built-in Desmos graphing calculator on the Digital SAT to solve systems, find zeros, test answer choices and save time on Math.',
    category: 'Math',
    readingTime: '8 min read',
    date: 'Dec 15, 2026',
    author: 'DSATGURU Math Team',
    image: '/b4.png',
    imageAlt: 'Graph of two intersecting lines on a graphing calculator screen',
    badgeColor: 'bg-purple-100 text-purple-700',
    thumbnailTone: 'from-purple-500 via-indigo-500 to-fuchsia-500',
    summary:
      'Learn 7 ways to use the built-in Desmos graphing calculator on the Digital SAT to solve systems, find zeros, test answer choices and save time on Math.',
    heroText:
      'Every Math question on the Digital SAT allows a calculator, and the Bluebook app includes the Desmos graphing calculator. Students who learn it well turn several multi-step algebra problems into a few seconds of graphing. Here are seven practical ways to use it.',
    sections: [
      {
        heading: '1. Solve systems of equations by graphing',
        body: 'Type both equations into Desmos and tap the point where the lines cross. The coordinates of the intersection are the solution. This works for linear systems and for a line crossing a curve, and it is usually faster than substitution.',
      },
      {
        heading: '2. Find zeros and vertices of quadratics',
        body: 'Enter the quadratic as y equals your expression. Desmos marks key points on the curve, such as the x-intercepts (zeros) and the vertex (maximum or minimum). Tap a point to see its coordinates. This answers many questions about roots, the minimum value and the axis of symmetry.',
      },
      {
        heading: '3. Test the answer choices',
        body: 'When a question asks which equation or expression matches a situation, enter the choices one at a time and compare the graphs or values with the given information. You can also type a value for x into an expression to check whether it gives the result the question asks for.',
      },
      {
        heading: '4. Use sliders for unknown constants',
        body: 'For questions such as "for what value of k does the system have no solution?", type the equations with k in them and Desmos offers to create a slider for k. Move the slider and watch what happens to the graphs. Two parallel lines mean no solution.',
      },
      {
        heading: '5. Graph inequalities',
        body: 'Type an inequality and Desmos shades the region that satisfies it. Graph two inequalities together and the overlapping region shows the solutions of the system, which makes it easy to check whether a point is a solution.',
      },
      {
        heading: '6. Use tables for data and patterns',
        body: 'Add a table to enter data points and see them plotted. For questions about the line of best fit or about whether data is linear or exponential, a table can show the pattern at a glance.',
      },
      {
        heading: '7. Use it as a fast, accurate arithmetic tool',
        body: 'For percent change, ratios, large powers and decimals, type the expression and read the result. Use parentheses carefully, because a missing bracket is the most common way to get a wrong answer from the calculator.',
      },
      {
        heading: 'When not to use Desmos',
        body: 'Desmos is a tool, not a replacement for algebra. If a question can be solved in one or two lines of algebra, do that. Typing takes time, and a typing error can cost you a point. Practise enough that you know instantly which method is faster.',
        bullets: [
          'Check the graph window. If the lines are off screen, zoom out or use the zoom to fit tool.',
          'Confirm the answer matches the question: is it asking for x, y, or a value of the expression?',
          'Practise with the Bluebook practice tests so the interface feels familiar on test day.',
        ],
      },
      {
        heading: 'Three worked examples',
        body: 'Try these yourself in the Desmos graphing calculator.',
        bullets: [
          'A system: enter y = 2x + 3 and y = -x + 9. The lines cross at (2, 7), so x = 2 and y = 7.',
          'A quadratic: enter y = x^2 - 6x + 5. The graph crosses the x-axis at 1 and 5, and the vertex, its lowest point, is (3, -4).',
          'An unknown constant: enter 3x + ky = 6 and 6x + 8y = 10, then add the slider for k. At k = 4 the two lines are parallel, so the system has no solution.',
        ],
      },
      {
        heading: 'Settings and typing mistakes to check',
        body: 'A small input error is an easy way to get a wrong answer from a correct method.',
        bullets: [
          'Angles: Desmos starts in radians. For a question in degrees, open the settings (the wrench icon) and switch to degrees.',
          'Fractions: put the whole numerator and the whole denominator in parentheses, as in (x + 2)/(x - 1).',
          'Negative numbers: (-3)^2 is 9, but -3^2 is -9.',
          'Line of best fit: enter the data in a table, then type y1 ~ mx1 + b to get the slope and intercept.',
        ],
      },
    ],
    keyTakeaways: [
      'A calculator is allowed on every Digital SAT Math question, and Bluebook includes Desmos.',
      'Graphing both equations of a system and tapping the intersection is often the fastest method.',
      'Sliders turn "for what value of k" questions into quick visual checks.',
      'Use parentheses carefully, and zoom out if you cannot see the intersection.',
      'If algebra is faster, use algebra. Desmos is a tool, not a replacement for skills.',
    ],
    faqs: [
      {
        question: 'Is a calculator allowed on the whole Digital SAT Math section?',
        answer:
          'Yes. Unlike the old paper SAT, a calculator is allowed on every Math question, and the Bluebook app includes a built-in Desmos graphing calculator.',
      },
      {
        question: 'Do I need to bring my own calculator to the Digital SAT?',
        answer:
          'No, because Desmos is built into the test. You may bring an approved handheld calculator if you prefer, but check College Board\'s list of allowed calculators before test day.',
      },
      {
        question: 'Is Desmos better than a handheld graphing calculator?',
        answer:
          'Many students prefer Desmos because it is built into the test and is quick to use. The best tool is the one you have practised with, so train on the same calculator you will use on test day.',
      },
      {
        question: 'How do I practise Desmos for the SAT?',
        answer:
          'Take full practice tests in the Bluebook app, which includes Desmos, and use the free Desmos graphing calculator when you practise problems. After each practice session, note which problems Desmos solved faster than algebra.',
      },
      {
        question: 'Does Desmos use degrees or radians on the SAT?',
        answer:
          'Desmos starts in radians. When a question gives angles in degrees, switch to degrees in the calculator settings first.',
      },
      {
        question: 'Can Desmos solve every SAT Math question?',
        answer:
          'No. It helps most with systems, quadratics, graph and function questions and checking answer choices. Questions on geometry, probability and reading data often need reasoning more than graphing.',
      },
    ],
  },

  {
    slug: 'sat-grammar-rules-punctuation-guide',
    title: 'SAT Grammar Rules: The Punctuation and Sentence Boundary Guide',
    metaTitle: 'SAT Grammar Rules: Punctuation and Sentence Boundaries',
    metaDescription:
      'Master the SAT grammar rules that show up again and again: commas, semicolons, colons, run-ons, agreement and modifiers, with clear examples.',
    category: 'Reading & Writing',
    readingTime: '9 min read',
    date: 'Dec 15, 2026',
    author: 'DSATGURU Reading & Writing Team',
    image: '/b1.png',
    imageAlt: 'Student marking grammar corrections on a practice passage',
    badgeColor: 'bg-rose-100 text-rose-700',
    thumbnailTone: 'from-rose-500 via-orange-500 to-amber-500',
    summary:
      'Master the SAT grammar rules that show up again and again: commas, semicolons, colons, run-ons, agreement and modifiers, with clear examples.',
    heroText:
      'The Standard English Conventions questions make up roughly one in four questions in the Digital SAT Reading and Writing section. The good news is that they test a small set of rules again and again. Learn these rules and you can answer most of them quickly and confidently.',
    sections: [
      {
        heading: 'Start with the sentence: independent clauses',
        body: 'An independent clause has a subject, a verb and expresses a complete thought, so it can stand alone as a sentence. Most punctuation questions ask whether the text on each side of a punctuation mark is an independent clause. If you can spot them, you can pick the right punctuation.',
      },
      {
        heading: 'Four ways to join two independent clauses',
        body: 'Two complete sentences can be joined correctly in four ways. A comma on its own is not one of them.',
        bullets: [
          'A period: "The test was long. She stayed focused."',
          'A semicolon: "The test was long; she stayed focused."',
          'A comma plus a coordinating conjunction (for, and, nor, but, or, yet, so): "The test was long, but she stayed focused."',
          'A colon or a dash, when the second clause explains the first: "She had one goal: stay focused."',
        ],
      },
      {
        heading: 'Comma splices, run-ons and fragments',
        body: 'These are the most common errors in the answer choices.',
        bullets: [
          'Comma splice: two independent clauses joined with only a comma ("The test was long, she stayed focused").',
          'Run-on: two independent clauses joined with no punctuation at all.',
          'Fragment: a group of words that is missing a subject, a verb or a complete thought.',
        ],
      },
      {
        heading: 'Semicolons and colons',
        body: 'A semicolon needs a complete sentence on both sides. A colon needs a complete sentence before it, and what follows can be a list, an explanation or a single word. If the words before the colon are not a complete sentence, the colon is wrong.',
      },
      {
        heading: 'Commas for extra information',
        body: 'Extra information that could be removed without changing the meaning is set off with matching punctuation on both sides: a pair of commas, a pair of dashes or a pair of parentheses. The pairs must match. Do not use a single comma between a subject and its verb or between a verb and its object.',
        bullets: [
          'Correct: "My tutor, who teaches Math, graded the test."',
          'Incorrect: "The students who studied, passed."',
        ],
      },
      {
        heading: 'Subject-verb agreement',
        body: 'The verb must match its subject, not the words in between. Cross out phrases that start with prepositions such as of, in or with and find the real subject.',
        bullets: [
          '"The box of pencils is on the desk." (The subject is box, which is singular.)',
          'Each, every, neither and either take singular verbs.',
          'In inverted sentences ("On the desk are three pencils"), find the subject after the verb.',
        ],
      },
      {
        heading: 'Pronouns, verb tense and modifiers',
        body: 'Pronouns must agree with the noun they replace in number, so a singular noun takes a singular pronoun. Keep verb tense consistent with the time frame of the passage. A modifier must be placed next to the word it describes, so check that an opening phrase describes the subject that follows the comma.',
      },
      {
        heading: 'Dashes, apostrophes and transition words',
        body: 'Three smaller rules appear often enough to learn on their own.',
        bullets: [
          'Dashes: a pair of dashes can set off extra information, and a single dash can introduce an explanation after a complete sentence.',
          'Apostrophes: its, their and whose show possession without an apostrophe. It\'s, they\'re and who\'s are short forms of two words.',
          'Transitions such as however and therefore do not join sentences by themselves. Write: "The test was long; however, she stayed focused."',
        ],
      },
      {
        heading: 'Two practice questions',
        body: 'Work these out before you read the answers.',
        bullets: [
          'Question 1: "The researchers collected samples for two years ___ they then analyzed the data." Choose a comma, a semicolon or no punctuation. Answer: the semicolon. Both sides are complete sentences, so a comma alone makes a comma splice and no punctuation makes a run-on.',
          'Question 2: "The collection of rare maps ___ displayed in the library." Choose is, are or were. Answer: is. The subject is collection, which is singular; maps belongs to the phrase "of rare maps".',
        ],
      },
    ],
    keyTakeaways: [
      'Decide first whether each side of a punctuation mark is an independent clause.',
      'A comma alone cannot join two independent clauses. Use a period, semicolon, comma plus conjunction, or colon.',
      'A semicolon needs a complete sentence on both sides, and a colon needs one before it.',
      'Set off extra information with matching punctuation on both sides.',
      'For agreement, ignore the words between the subject and the verb.',
    ],
    faqs: [
      {
        question: 'How many grammar questions are on the Digital SAT?',
        answer:
          'Standard English Conventions is about 26% of the Reading and Writing section, which is roughly one in four of its 54 questions.',
      },
      {
        question: 'What is a comma splice?',
        answer:
          'A comma splice is an error where two independent clauses are joined by only a comma. Fix it with a period, a semicolon or a comma plus a coordinating conjunction such as and or but.',
      },
      {
        question: 'When should I use a semicolon on the SAT?',
        answer:
          'Use a semicolon between two complete sentences that are closely related. If either side could not stand alone as a sentence, a semicolon is wrong.',
      },
      {
        question: 'What is the difference between a colon and a semicolon?',
        answer:
          'A semicolon joins two complete sentences. A colon comes after a complete sentence and introduces an explanation, a list or an example.',
      },
      {
        question: 'Can a dash be the right answer on the SAT?',
        answer:
          'Yes. A pair of dashes can set off extra information, and a single dash can introduce an explanation after a complete sentence. If extra information opens with a dash, it must close with a dash, not a comma.',
      },
      {
        question: 'How can I improve my SAT grammar score quickly?',
        answer:
          'Learn the small set of rules in this guide, practise with exam-style questions, and for each missed question write down which rule it tested. Reviewing that list is the quickest way to stop repeating the same mistakes.',
      },
    ],
  },

  {
    slug: 'digital-sat-test-day-checklist',
    title: 'Digital SAT Test Day Checklist: What to Bring, Do and Expect',
    metaTitle: 'Digital SAT Test Day Checklist: What to Bring and Expect',
    metaDescription:
      'A simple Digital SAT test day checklist: what to prepare, what to bring, how the test runs in the Bluebook app, and what to do if something goes wrong.',
    category: 'Exam Basics',
    readingTime: '7 min read',
    date: 'Dec 15, 2026',
    author: 'DSATGURU Academic Team',
    image: '/b3.png',
    imageAlt: 'Backpack, laptop and admission ticket ready for the Digital SAT',
    badgeColor: 'bg-emerald-100 text-emerald-700',
    thumbnailTone: 'from-emerald-500 via-teal-500 to-green-500',
    summary:
      'A simple Digital SAT test day checklist: what to prepare, what to bring, how the test runs in the Bluebook app, and what to do if something goes wrong.',
    heroText:
      'A calm test day starts the day before. This checklist covers what to prepare, what to bring, what the test looks like once you sit down, and what to do if something unexpected happens. Always confirm the final details on College Board\'s website, because rules and requirements can change.',
    sections: [
      {
        heading: 'The week before',
        body: 'Do these things early so nothing is a surprise.',
        bullets: [
          'Install the Bluebook app on the device you plan to use, and complete its exam setup and device checks.',
          'Take at least one full practice test in Bluebook so the interface, timer and tools feel familiar.',
          'Confirm your test center, location and reporting time in your College Board account.',
          'Plan your route and travel time.',
        ],
      },
      {
        heading: 'The night before',
        bullets: [
          'Do light review only. Skip new topics and full practice tests.',
          'Charge your device and pack the charger.',
          'Pack your admission ticket and an acceptable photo ID as College Board instructs.',
          'Go to bed early.',
        ],
      },
      {
        heading: 'What to bring',
        body: 'Check College Board\'s official list before test day. In general you will need:',
        bullets: [
          'A fully charged device with Bluebook installed, plus its charger',
          'Your admission ticket and acceptable photo ID',
          'An approved calculator, if you prefer it to the built-in Desmos calculator',
          'A snack and water for the break',
        ],
      },
      {
        heading: 'How the test runs',
        body: 'The Digital SAT has two sections taken in this order, with a break in the middle.',
        bullets: [
          'Reading and Writing: two modules of 27 questions, with 32 minutes per module',
          'A 10-minute break',
          'Math: two modules of 22 questions, with 35 minutes per module',
          'Total testing time: 2 hours and 14 minutes',
        ],
      },
      {
        heading: 'Tools inside the Bluebook app',
        body: 'Learn the tools beforehand so you can use them without thinking:',
        bullets: [
          'A timer that you can hide or show',
          'A flag feature to mark questions to return to, and a navigator to jump between questions',
          'An answer-elimination tool to cross out options',
          'In Math, the built-in Desmos graphing calculator and a reference sheet',
        ],
      },
      {
        heading: 'During the test',
        bullets: [
          'Answer every question. There is no penalty for wrong answers.',
          'On your first pass, skip and flag anything that will take more than a minute or two.',
          'Watch the clock at the halfway point of each module.',
          'Do not use your phone or other devices while testing.',
        ],
      },
      {
        heading: 'If something goes wrong',
        body: 'Stay calm and tell your proctor right away. Bluebook saves your answers as you go, so a brief technical problem should not erase your work. Ask the proctor what to do rather than trying to fix it yourself.',
      },
      {
        heading: 'Arrival and check-in',
        body: 'For weekend SAT dates, College Board\'s usual instruction is to arrive by 7:45 a.m. Test center doors close at 8:00 a.m., and students who arrive later are not admitted. School-day testing follows your school\'s schedule. Check your admission ticket for your test center and time, and have your photo ID and ticket ready at check-in.',
      },
      {
        heading: 'What to leave at home',
        body: 'Using a prohibited device, or having one make a noise, can get you dismissed and your scores cancelled.',
        bullets: [
          'Smartwatches and fitness trackers',
          'Headphones and earbuds',
          'Notes, books and study guides',
          'Any extra electronic device. Phones must be switched off and put away.',
        ],
      },
      {
        heading: 'If you do not have a suitable device',
        body: 'College Board can lend a device to students who need one, but you have to ask well before test day, so check the deadline when you register. Scratch paper is provided at the test center; bring a pencil or pen for working.',
      },
    ],
    keyTakeaways: [
      'Install Bluebook, complete the device checks and take a practice test in the app before test day.',
      'Pack the night before: charged device and charger, admission ticket, photo ID, snack and water.',
      'Reading and Writing comes first, then a 10-minute break, then Math.',
      'Total testing time is 2 hours and 14 minutes.',
      'Confirm the latest rules on College Board\'s website, since requirements can change.',
    ],
    faqs: [
      {
        question: 'How long is the Digital SAT?',
        answer:
          'The testing time is 2 hours and 14 minutes: 64 minutes for Reading and Writing and 70 minutes for Math, with a 10-minute break between the sections.',
      },
      {
        question: 'Which section comes first on the Digital SAT?',
        answer:
          'Reading and Writing comes first, followed by a 10-minute break, and then the Math section.',
      },
      {
        question: 'Can I use my phone during the SAT?',
        answer:
          'No. Phones and other devices must stay put away while you are testing. Follow your test center\'s instructions about where to keep them.',
      },
      {
        question: 'What happens if my device has a problem during the test?',
        answer:
          'Tell your proctor immediately. Bluebook saves your answers as you go, so a short interruption should not erase your work.',
      },
      {
        question: 'What time should I arrive for the SAT?',
        answer:
          'For weekend test dates, arrive by 7:45 a.m. because doors close at 8:00 a.m. Your admission ticket shows your test center and time.',
      },
      {
        question: 'Should I take a practice test the day before the SAT?',
        answer:
          'No. Rest instead. Do light review only, such as your error log, and make sure your device, ticket and ID are packed.',
      },
    ],
  },
]
