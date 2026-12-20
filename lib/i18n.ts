export type Lang = "en" | "ur";

type Strings = Record<string, string>;

const en: Strings = {
  // Nav / chrome
  "nav.features": "Features",
  "nav.how": "How it works",
  "nav.estimate": "Estimate",
  "nav.dashboard": "Dashboard",
  "nav.login": "Log in",
  "nav.estimateCta": "Estimate my move",
  "nav.langSwitch": "اردو",
  "nav.langSwitchAria": "Switch to Urdu",
  "nav.menu": "Menu",
  "nav.tools": "Tools",
  "nav.trueCost": "True Cost",
  "nav.quoteCoach": "Quote Coach",
  "nav.inventory": "Inventory",
  "nav.roommates": "Roommate Lab",
  "nav.homeHunt": "Home Hunt",
  "nav.runSheet": "Run Sheet",

  // More tools (landing + estimate next steps)
  "moreTools.title": "More tools for your move",
  "moreTools.subtitle":
    "Everything from comparing homes to moving-day handover — runs in your browser with no account needed.",
  "moreTools.trueCost.body":
    "Compare up to 3 homes with deposit, bills, backup power, commute, and move cost.",
  "moreTools.quoteCoach.body":
    "Spot hidden charges across 3 mover quotes with EN, Urdu & Roman Urdu call scripts.",
  "moreTools.inventory.body":
    "Room-by-room item counts, fragile tags, 1-page handover sheet, and estimate prefill.",
  "moreTools.roommates.body":
    "Pass-the-phone 10-question quiz, compatibility matrix, and printable House Agreement.",
  "moreTools.homeHunt.body":
    "Google search links, broker WhatsApp scripts, visit checklist, and local shortlist.",
  "moreTools.runSheet.body":
    "Hour-by-hour moving day timeline with countdown, checkboxes, and 1-page print.",
  "nextSteps.title": "Next steps for your move",
  "nextSteps.subtitle":
    "Your estimate range and route are ready to use inside these tools on this device.",

  // Hero
  "hero.badge": "Built for Pakistani movers",
  "hero.title.1": "Moving is a headache.",
  "hero.title.2": "The bill shouldn't be a guess.",
  "hero.subtitle":
    "Get a realistic cost range for your house move anywhere in Pakistan, and check whether the quote a mover gave you is fair — in under a minute.",
  "hero.cta": "Estimate my move",
  "hero.cta2": "Check a quote",
  "hero.try": "Try an example",
  "hero.tryHint": "See a full result in 10 seconds",
  "hero.trust1": "No sign-up to start",
  "hero.trust2": "English & Urdu",
  "hero.trust3": "Free to use",

  // Problem
  "problem.eyebrow": "The problem",
  "problem.title": "Nobody knows what a move should cost",
  "problem.body":
    "In Pakistan, moving prices are verbal. There is no standard rate, so families are quoted wildly different numbers — and many overpay simply because they had nothing to compare against.",
  "problem.p1": "Quotes vary by thousands of rupees for the same move.",
  "problem.p2": "Extra charges for stairs, delays or \"AC fitting\" appear later.",
  "problem.p3": "First-time renters and students get the worst deals.",

  // Audience
  "audience.title": "Who it is for",
  "audience.families": "Families shifting from one home to another",
  "audience.students": "Students and young renters moving to a new city",
  "audience.office": "Small offices and shops relocating",
  "audience.movers": "Movers who want fair, informed customers",

  // Features
  "features.title": "What ShiftSaathi does",
  "features.f1.title": "A cost range, not a fake number",
  "features.f1.body":
    "We show a low-to-high range in rupees, broken into transport, packing, labour, loading and optional insurance.",
  "features.f2.title": "Is this quote fair?",
  "features.f2.body":
    "Paste the number a mover gave you. We place it on the range and tell you if you should push back.",
  "features.f3.title": "Describe your move in one line",
  "features.f3.body":
    "Type it in English, Urdu or Roman Urdu — like a WhatsApp message — and we fill the form for you.",
  "features.f4.title": "A plan you can follow",
  "features.f4.body":
    "A checklist from 30 days before to moving day, plus packing tips for Pakistani homes.",
  "features.f5.title": "We show our work",
  "features.f5.body":
    "Every estimate lists the assumptions, a confidence label, and the rate card behind it.",
  "features.f6.title": "Save, share and print",
  "features.f6.body":
    "Keep estimates in your dashboard, send them on WhatsApp, or download a PDF.",

  // How it works
  "how.title": "How it works",
  "how.s1.title": "Tell us the move",
  "how.s1.body":
    "Route, home size, items and floors — or just describe it in one line.",
  "how.s2.title": "We work out the range",
  "how.s2.body":
    "A transparent cost engine adds up each part and shows a low-to-high range.",
  "how.s3.title": "Check the quote",
  "how.s3.body":
    "Compare a mover's price against the range and get questions to negotiate with.",
  "how.step": "Step",

  // For movers
  "movers.eyebrow": "For movers",
  "movers.title": "For movers who quote honestly",
  "movers.body":
    "We are building a directory of verified Pakistani movers who give clear, itemised quotes. Customers who arrive with a fair number are easier to work with — and they come back.",
  "movers.badge": "Coming soon",
  "movers.cta": "Register interest",

  // Roadmap
  "roadmap.title": "What's next",
  "roadmap.r1.title": "Verified movers",
  "roadmap.r1.body": "A checked directory with real reviews and itemised quotes.",
  "roadmap.r2.title": "City-wise rate cards",
  "roadmap.r2.body": "Tune the estimate to your city's going rates.",
  "roadmap.r3.title": "Photo-based inventory",
  "roadmap.r3.body": "Snap a room and let the app list the items for you.",

  // CTA band
  "cta.title": "Know the number before you call a mover",
  "cta.body": "Free, instant, and in plain rupees. Save it or share it when you're ready.",
  "cta.button": "Estimate my move",

  // Footer
  "footer.tagline": "Moving cost estimator & planner for Pakistan.",
  "footer.note":
    "Estimates are illustrative and based on typical Pakistani market rates — not a quotation. Always confirm final pricing with your mover.",

  // Estimate / form
  "estimate.title": "Plan your move",
  "estimate.subtitle":
    "Describe your move, or answer a few quick questions. We'll estimate the cost and build your plan.",
  "estimate.badge.free": "Free · no sign-up required",
  "estimate.badge.edit": "Editing a saved estimate",
  "form.tab.describe": "Describe it",
  "form.tab.questions": "Answer questions",
  "form.describe.label": "Describe your move",
  "form.describe.placeholder":
    "e.g. Moving a 2 bedroom flat from Lahore to Islamabad next month, 3rd floor, no lift, with a fridge and a sofa.",
  "form.describe.help":
    "English, Urdu or Roman Urdu. We'll pick out the route, size and items.",
  "form.describe.button": "Get my plan",
  "form.describe.example": "Try an example",
  "form.describe.parsed": "Here's what we understood",
  "form.describe.parsedMissing": "We still need a couple of details. Fill them below.",
  "form.describe.empty": "Add a short description of your move to continue.",
  "parsed.from": "From",
  "parsed.to": "To",
  "parsed.type": "Move type",
  "parsed.floors": "Floors",
  "parsed.lift": "Lift",
  "parsed.yes": "Yes",
  "parsed.no": "No",
  "parsed.items": "Items",
  "parsed.recognised": "recognised",

  "form.step0.title": "Where are you moving?",
  "form.step0.sub": "Choose your current city and destination.",
  "form.step1.title": "What kind of move is it?",
  "form.step1.sub": "This helps us size the right vehicle and crew.",
  "form.step2.title": "What are you moving?",
  "form.step2.sub": "Pick items from the catalogue or add your own.",
  "form.step3.title": "A few last details",
  "form.step3.sub": "These fine-tune your estimate and plan.",
  "form.from": "Moving from",
  "form.to": "Moving to",
  "form.fromPh": "Select origin city",
  "form.toPh": "Select destination city",
  "form.distance": "Approximate distance (km)",
  "form.distanceLocal": "Same-city move detected — local rates apply.",
  "form.distanceAuto": "Auto-calculated; edit if you know the route better.",
  "form.localMove": "Local move",
  "form.moveType": "Move type",
  "form.date": "Preferred move date",
  "form.dateHelp": "Peak season (summer & year-end) can raise rates 10–20%.",
  "form.items.selected": "selected",
  "form.items.addSuggested": "Add suggested items",
  "form.items.clear": "Clear all",
  "form.items.custom": "Add a custom item",
  "form.items.customPh": "e.g. Piano, Generator",
  "form.items.add": "Add",
  "form.items.added": "Suggested items added",
  "form.items.duplicate": "That item is already in your list",
  "form.items.remove": "Remove",
  "form.ready": "Estimate ready",
  "form.error": "Something went wrong",
  "form.moveFallback": "Move",
  "form.opt.packing": "Professional packing material",
  "form.opt.packingSub": "Cartons, bubble wrap & covers (recommended)",
  "form.opt.insurance": "Transit insurance (optional)",
  "form.opt.insuranceSub": "Adds about 1.5% of goods value",
  "form.opt.lift": "Lift / elevator available",
  "form.opt.liftSub": "Reduces manual carrying cost",
  "form.opt.floors": "Stairs / floors to climb",
  "form.opt.floorsWithLift": "Not needed with a lift",
  "form.opt.floorsHelp": "Higher floors cost more",
  "form.review": "Review",
  "form.review.route": "Route",
  "form.review.distance": "Distance",
  "form.review.type": "Move type",
  "form.review.date": "Date",
  "form.review.items": "Items",
  "form.review.extras": "Extras",
  "form.review.none": "None",
  "form.back": "Back",
  "form.continue": "Continue",
  "form.generate": "Get my estimate",
  "form.generating": "Working it out…",
  "form.reset": "Start over",

  // Results
  "result.ready": "Your estimate & plan",
  "result.range": "Most likely",
  "result.typicalRange": "Typical range",
  "result.categories": "cost categories",
  "result.tab.breakdown": "Breakdown",
  "result.tab.factors": "What changes it",
  "result.tab.plan": "Moving plan",
  "result.total": "Total",
  "result.save": "Save to dashboard",
  "result.update": "Update saved estimate",
  "result.saving": "Saving…",
  "result.whatsapp": "Share on WhatsApp",
  "result.pdf": "Download PDF",
  "result.copy": "Copy summary",
  "result.copied": "Copied",
  "result.saved": "Saved",
  "result.ai": "AI refined",
  "result.model": "Rule-based",
  "result.estimateIn": "Estimated in",
  "result.disclaimer":
    "Estimates are illustrative and based on typical Pakistani market rates — not a quotation.",
  "result.aiOffline":
    "AI narration is offline right now, so this estimate uses our transparent built-in engine. The numbers are still solid.",
  "result.signInToSave": "Sign in to save this estimate to your dashboard.",
  "result.updated": "Estimate updated",
  "result.savedToDash": "Estimate saved to your dashboard",
  "result.saveError": "Could not save the estimate",
  "result.copiedToast": "Estimate copied to clipboard",
  "result.copyError": "Could not copy",

  // Results hero + checklist
  "result.rangeTitle": "Your estimated cost range",
  "result.mostLikely": "Most likely",
  "result.source.ai": "AI-refined",
  "result.source.model": "Built-in engine",
  "checklist.title": "Your move checklist",
  "checklist.sub": "Ticks are saved on this device only.",
  "checklist.c1": "Confirm your move date with the mover, in writing",
  "checklist.c2": "Get 2–3 quotes and compare them against this range",
  "checklist.c3": "Book the truck and packing crew",
  "checklist.c4": "Pack fragile items and electronics separately",
  "checklist.c5": "Keep documents, cash and jewellery with you",
  "checklist.c6": "Update your address: CNIC, utilities, internet",

  // Confidence
  "confidence.label": "Confidence",
  "confidence.high": "High",
  "confidence.medium": "Medium",
  "confidence.low": "Low",
  "confidence.whatMissing": "What's missing",

  // How we calculate
  "calc.title": "How we calculate this",
  "calc.formula": "Formula",
  "calc.formula.body":
    "Total = Transport + Packing material + Labour + Loading/unloading + Insurance (optional).",
  "calc.ratecard": "Rate card",
  "calc.ratecard.note":
    "Illustrative rates based on typical Pakistani market prices — not live market data.",
  "calc.assumptions": "Assumptions",
  "calc.distanceAssumed": "Distance estimated from city coordinates (road factor 1.28).",
  "calc.distanceKnown": "Using the distance you provided.",

  // Engine output labels (breakdown, rate card, confidence reasons)
  "engine.bd.transport": "Transport / Vehicle",
  "engine.bd.packing": "Packing Material",
  "engine.bd.labour": "Labour (Packing Crew)",
  "engine.bd.loading": "Loading & Unloading",
  "engine.bd.insurance": "Insurance (optional)",
  "engine.bd.transport.local": "Intra-city truck & fuel",
  "engine.bd.transport.intercity": "Intercity freight",
  "engine.bd.packing.desc": "Cartons, bubble wrap, tape, mattress & sofa covers",
  "engine.bd.packing.skip": "Skipped — you are packing yourself",
  "engine.bd.labour.desc": "Trained packers & helpers",
  "engine.bd.loading.lift": "Includes lift access",
  "engine.bd.loading.stair": "Ground-floor / stair handling",
  "engine.bd.insurance.desc": "Transit cover for your goods",
  "engine.bd.insurance.skip": "Not selected — add for peace of mind",
  "engine.rc.transport": "Transport / Vehicle",
  "engine.rc.packing": "Packing material",
  "engine.rc.labour": "Labour (packing crew)",
  "engine.rc.loading": "Loading & unloading",
  "engine.rc.insurance": "Insurance (optional)",
  "engine.rc.basis.local": "Intra-city truck & fuel",
  "engine.rc.basis.intercity": "Intercity freight",
  "engine.rc.basis.packing": "Cartons, bubble wrap, tape & covers",
  "engine.rc.basis.labour": "Trained packers & helpers",
  "engine.rc.basis.loading": "Carrying in and out",
  "engine.rc.basis.insurance": "Transit cover",
  "engine.conf.missing.distance": "An exact distance",
  "engine.conf.missing.items": "Your item list",
  "engine.conf.missing.date": "A move date",
  "engine.conf.missing.floors": "Floor & lift details",

  // Quote checker
  "quote.title": "Is this quote fair?",
  "quote.subtitle":
    "Type the amount a mover quoted you. We'll place it against our range.",
  "quote.placeholder": "e.g. 65000",
  "quote.check": "Check this quote",
  "quote.clear": "Clear",
  "quote.verdict.fair": "This looks fair",
  "quote.verdict.low": "Suspiciously low",
  "quote.verdict.high": "Too high — negotiate",
  "quote.msg.fair":
    "This sits inside the typical range. Ask for the quote in writing and confirm what's included.",
  "quote.msg.low":
    "Below the typical range. Very cheap quotes often add charges later — confirm there are no hidden extras.",
  "quote.msg.high":
    "Above the typical range. You have room to negotiate — use the questions below.",
  "quote.questions": "Ask these before you agree",
  "quote.q1":
    "Is this all-in — transport, packing material, labour and loading/unloading?",
  "quote.q2":
    "Is transit insurance included, and what happens if something breaks?",
  "quote.q3":
    "Are there extra charges for stairs, no lift, waiting time or tolls?",
  "quote.position": "Your quote",
  "quote.low": "Low",
  "quote.high": "High",

  // Auth
  "auth.welcome": "Welcome back",
  "auth.loginSub": "Log in to save and manage your move estimates.",
  "auth.createTitle": "Create your account",
  "auth.signupSub": "Save multiple estimates and revisit your moving plans anytime.",
  "auth.google": "Continue with Google",
  "auth.or": "or",
  "auth.email": "Email",
  "auth.password": "Password",
  "auth.create": "Create account",
  "auth.login": "Log in",
  "auth.haveAccount": "Already have an account?",
  "auth.newHere": "New to ShiftSaathi?",
  "auth.createLink": "Create an account",
  "auth.welcomeToast": "Welcome to ShiftSaathi!",
  "auth.confirmEmail": "Check your email to confirm your account.",
  "auth.welcomeBackToast": "Welcome back!",
  "auth.failed": "Authentication failed",
  "auth.googleFailed": "Could not start Google sign-in",

  // Dashboard
  "dash.title": "Your dashboard",
  "dash.signedIn": "Signed in as",
  "dash.newEstimate": "New estimate",
  "dash.saved": "Saved estimates",
  "dash.combined": "Combined value",
  "dash.aiAssisted": "AI-assisted",
  "dash.noEstimates": "No estimates yet",
  "dash.noEstimatesSub":
    "Create your first move estimate and it will appear here.",
  "dash.loadError":
    "Could not load your estimates. Make sure the database schema has been run.",
  "dash.viewPlan": "View plan",
  "dash.reestimate": "Re-estimate",
  "dash.range": "Range",
  "dash.itemLines": "item lines",
  "dash.savedOn": "Saved",
  "dash.configTitle": "Supabase not configured",
  "dash.configBody":
    "Add your Supabase credentials and run the schema to enable accounts and the dashboard.",
  "dash.estimateWithout": "Estimate without an account",

  // Moves (saved)
  "moves.title": "Saved estimate",
  "moves.back": "Dashboard",

  // Delete dialog
  "delete.label": "Delete",
  "delete.title": "Delete this estimate?",
  "delete.body":
    "This will permanently remove the estimate and its moving plan. This action cannot be undone.",
  "delete.cancel": "Cancel",
  "delete.confirm": "Delete",
  "delete.done": "Estimate deleted",
  "delete.error": "Could not delete",

  // User nav
  "user.account": "Account",
  "user.signedInAs": "Signed in as",
  "user.newEstimate": "New estimate",
  "user.signOut": "Sign out",
  "user.signedOut": "Signed out",
  "user.signOutError": "Could not sign out",

  // Theme
  "theme.toggle": "Toggle theme",

  // Boxes / misc
  "box.yourMove": "Your move",
  "box.sample": "Sample",
  "box.sampleNote": "Example estimate for a 2 bedroom move.",
  "misc.cities": "Covering major cities",
  "misc.more": "more",
};

const ur: Strings = {
  "nav.features": "خصوصیات",
  "nav.how": "طریقہ کار",
  "nav.estimate": "تخمینہ",
  "nav.dashboard": "ڈیش بورڈ",
  "nav.login": "لاگ اِن",
  "nav.estimateCta": "میرے انتقال کا تخمینہ",
  "nav.langSwitch": "English",
  "nav.langSwitchAria": "انگریزی میں بدلیں",
  "nav.menu": "مینو",
  "nav.tools": "ٹولز",
  "nav.trueCost": "اصل خرچ",
  "nav.quoteCoach": "کوٹ کوچ",
  "nav.inventory": "سامان کی فہرست",
  "nav.roommates": "روم میٹ لیب",
  "nav.homeHunt": "گھر تلاش",
  "nav.runSheet": "منتقلی شیڈول",

  "moreTools.title": "آپ کی منتقلی کے لیے مزید ٹولز",
  "moreTools.subtitle":
    "گھر کے موازنے سے لے کر منتقلی کے دن تک — اکاؤنٹ کے بغیر آپ کے براؤزر میں۔",
  "moreTools.trueCost.body":
    "ڈپازٹ، بل، بیک اپ پاور، سفر اور منتقلی ملا کر ۳ گھروں کا موازنہ کریں۔",
  "moreTools.quoteCoach.body":
    "۳ موور ریٹس میں پوشیدہ چارجز پکڑیں اور ۳ زبانوں میں کال اسکرپٹ لیں۔",
  "moreTools.inventory.body":
    "کمرے کے حساب سے سامان، نازک ٹیگ، ۱ صفحہ ہینڈ اوور شیٹ اور تخمینے میں منتقلی۔",
  "moreTools.roommates.body":
    "ایک فون پر ۱۰ سوالات کا کوئز، مطابقت میٹرکس اور گھر کا معاہدہ۔",
  "moreTools.homeHunt.body":
    "گوگل سرچ لنکس، بروکر وہاٹس ایپ پیغام، وزٹ چیک لسٹ اور شارٹ لسٹ۔",
  "moreTools.runSheet.body":
    "کاؤنٹ ڈاؤن، چیک باکس اور ۱ صفحہ پرنٹ کے ساتھ گھنٹہ وار شیڈول۔",
  "nextSteps.title": "اگلے مراحل",
  "nextSteps.subtitle":
    "آپ کے تخمینے کی حد اور راستہ اسی ڈیوائس پر ان ٹولز میں استعمال کے لیے تیار ہیں۔",

  "hero.badge": "پاکستانی گھریلو منتقلی کے لیے",
  "hero.title.1": "منتقلی ایک سر درد ہے۔",
  "hero.title.2": "بل کا اندازہ لگانا ضروری نہیں۔",
  "hero.subtitle":
    "پاکستان میں کہیں بھی اپنے گھر کی منتقلی کا حقیقت پسندانہ خرچ معلوم کریں، اور جانچیں کہ موور کا دیا ہوا ریٹ مناسب ہے یا نہیں — ایک منٹ سے بھی کم میں۔",
  "hero.cta": "منتقلی کا تخمینہ",
  "hero.cta2": "ریٹ چیک کریں",
  "hero.try": "ایک مثال آزمائیں",
  "hero.tryHint": "دس سیکنڈ میں مکمل نتیجہ دیکھیں",
  "hero.trust1": "شروع کرنے کے لیے اکاؤنٹ ضروری نہیں",
  "hero.trust2": "انگریزی اور اردو",
  "hero.trust3": "استعمال بالکل مفت",

  "problem.eyebrow": "مسئلہ",
  "problem.title": "کسی کو معلوم نہیں کہ منتقلی کا اصل خرچ کتنا ہوتا ہے",
  "problem.body":
    "پاکستان میں منتقلی کے ریٹ زبانی ہوتے ہیں۔ کوئی معیاری ریٹ نہیں، اس لیے گھر والوں کو طرح طرح کے ریٹ بتائے جاتے ہیں — اور بہت سے لوگ صرف اس لیے زیادہ پیسے دیتے ہیں کہ اُن کے پاس موازنے کا کوئی ذریعہ نہیں تھا۔",
  "problem.p1": "ایک ہی منتقلی کے لیے ہزاروں روپے کا فرق ہوتا ہے۔",
  "problem.p2": "سیڑھیوں، تاخیر یا \"اے سی فٹنگ\" کے اضافی چارجز بعد میں سامنے آتے ہیں۔",
  "problem.p3": "پہلی بار کرایہ پر رہنے والے اور طلبہ سب سے زیادہ متاثر ہوتے ہیں۔",

  "audience.title": "یہ کس کے لیے ہے",
  "audience.families": "وہ گھرانے جو ایک گھر سے دوسرے میں جا رہے ہیں",
  "audience.students": "طلبہ اور نئے کرایہ دار جو نئے شہر جا رہے ہیں",
  "audience.office": "چھوٹے دفاتر اور دکانیں جو جگہ بدل رہے ہیں",
  "audience.movers": "وہ موور جو ایماندار اور باخبر گاہک چاہتے ہیں",

  "features.title": "شفت ساتھی کیا کرتا ہے",
  "features.f1.title": "اصل خرچ کی حد، جعلی نمبر نہیں",
  "features.f1.body":
    "ہم روپوں میں کم سے زیادہ کی حد دکھاتے ہیں، جو نقل و حمل، پیکنگ، مزدوری، لوڈنگ اور اختیاری بیمہ میں تقسیم ہوتی ہے۔",
  "features.f2.title": "کیا یہ ریٹ مناسب ہے؟",
  "features.f2.body":
    "موور کا بتایا ہوا نمبر لکھیں۔ ہم اُسے حد پر رکھ کر بتاتے ہیں کہ آپ کو ریٹ کم کروانے کی ضرورت ہے یا نہیں۔",
  "features.f3.title": "ایک لائن میں اپنی منتقلی بیان کریں",
  "features.f3.body":
    "انگریزی، اردو یا رومن اردو میں لکھیں — وہاٹس ایپ پیغام کی طرح — اور ہم فارم خود بھر دیں گے۔",
  "features.f4.title": "ایک ایسا منصوبہ جس پر عمل کر سکیں",
  "features.f4.body":
    "منتقلی سے تیس دن پہلے سے لے کر منتقلی کے دن تک چیک لسٹ، اور پاکستانی گھروں کے لیے پیکنگ کے مشورے۔",
  "features.f5.title": "ہم اپنا حساب کھلے عام دکھاتے ہیں",
  "features.f5.body":
    "ہر تخمینہ مفروضے، اعتماد کی سطح اور ریٹ کارڈ کے ساتھ آتا ہے۔",
  "features.f6.title": "محفوظ کریں، شیئر کریں، پرنٹ کریں",
  "features.f6.body":
    "تخمینے ڈیش بورڈ میں رکھیں، وہاٹس ایپ پر بھیجیں، یا پی ڈی ایف ڈاؤن لوڈ کریں۔",

  "how.title": "یہ کیسے کام کرتا ہے",
  "how.s1.title": "ہمیں منتقلی بتائیں",
  "how.s1.body": "راستہ، گھر کا سائز، سامان اور منزلیں — یا صرف ایک لائن میں لکھ دیں۔",
  "how.s2.title": "ہم حد معلوم کرتے ہیں",
  "how.s2.body":
    "ایک شفاف خرچ انجن ہر حصے کا حساب لگا کر کم سے زیادہ کی حد دکھاتا ہے۔",
  "how.s3.title": "ریٹ چیک کریں",
  "how.s3.body":
    "موور کی قیمت کو حد سے موازنہ کریں اور سودے بازی کے لیے سوالات حاصل کریں۔",
  "how.step": "مرحلہ",

  "movers.eyebrow": "موورز کے لیے",
  "movers.title": "ایمانداری سے ریٹ دینے والے موورز کے لیے",
  "movers.body":
    "ہم تصدیق شدہ پاکستانی موورز کی فہرست بنا رہے ہیں جو واضح، تفصیلی ریٹ دیتے ہیں۔ مناسب نمبر کے ساتھ آنے والے گاہک کے ساتھ کام کرنا آسان ہوتا ہے — اور وہ دوبارہ آتے ہیں۔",
  "movers.badge": "بہت جلد",
  "movers.cta": "دلچسپی درج کریں",

  "roadmap.title": "آگے کیا",
  "roadmap.r1.title": "تصدیق شدہ موورز",
  "roadmap.r1.body": "اصلی ریویوز اور تفصیلی ریٹ کے ساتھ جانچی گئی فہرست۔",
  "roadmap.r2.title": "شہر کے مطابق ریٹ کارڈ",
  "roadmap.r2.body": "اپنے شہر کے موجودہ ریٹ کے مطابق تخمینہ۔",
  "roadmap.r3.title": "تصویر سے سامان کی فہرست",
  "roadmap.r3.body": "کمرے کی تصویر لیں اور ایپ خود سامان کی فہرست بنا دے۔",

  "cta.title": "موور کو فون کرنے سے پہلے نمبر جان لیں",
  "cta.body": "مفت، فوری، اور سیدھے روپوں میں۔ جب چاہیں محفوظ یا شیئر کریں۔",
  "cta.button": "منتقلی کا تخمینہ",

  "footer.tagline": "پاکستان کے لیے منتقلی کے خرچ کا تخمینہ اور منصوبہ۔",
  "footer.note":
    "تخمینے مثال کے طور پر عام پاکستانی ریٹس کی بنیاد پر ہیں — یہ کوٹیشن نہیں۔ حتمی قیمت موور سے تصدیق کریں۔",

  "estimate.title": "اپنی منتقلی کی منصوبہ بندی",
  "estimate.subtitle":
    "اپنی منتقلی بیان کریں، یا چند مختصر سوالات کے جواب دیں۔ ہم خرچ کا تخمینہ لگا کر منصوبہ بنا دیں گے۔",
  "estimate.badge.free": "مفت · اکاؤنٹ ضروری نہیں",
  "estimate.badge.edit": "محفوظ تخمینہ میں تبدیلی",
  "form.tab.describe": "بیان کریں",
  "form.tab.questions": "سوالات کے جواب",
  "form.describe.label": "اپنی منتقلی بیان کریں",
  "form.describe.placeholder":
    "مثلاً: لاہور سے اسلام آباد دو بیڈ روم فلیٹ اگلے مہینے، تیسری منزل، لفٹ نہیں، فرج اور صوفے کے ساتھ۔",
  "form.describe.help": "انگریزی، اردو یا رومن اردو۔ ہم راستہ، سائز اور سامان نکال لیں گے۔",
  "form.describe.button": "میرا منصوبہ بنائیں",
  "form.describe.example": "ایک مثال آزمائیں",
  "form.describe.parsed": "ہم نے یہ سمجھا",
  "form.describe.parsedMissing": "ہمیں اب بھی چند تفصیلات چاہیے۔ نیچے بھر دیں۔",
  "form.describe.empty": "آگے بڑھنے کے لیے اپنی منتقلی کی مختصر تفصیل لکھیں۔",
  "parsed.from": "کہاں سے",
  "parsed.to": "کہاں تک",
  "parsed.type": "قسم",
  "parsed.floors": "منزلیں",
  "parsed.lift": "لفٹ",
  "parsed.yes": "ہاں",
  "parsed.no": "نہیں",
  "parsed.items": "سامان",
  "parsed.recognised": "شناخت شدہ",

  "form.step0.title": "آپ کہاں سے کہاں جا رہے ہیں؟",
  "form.step0.sub": "اپنا موجودہ اور نیا شہر منتخب کریں۔",
  "form.step1.title": "کیسی منتقلی ہے؟",
  "form.step1.sub": "اس سے ہمیں مناسب گاڑی اور عملہ کا اندازہ ہوتا ہے۔",
  "form.step2.title": "آپ کیا منتقل کر رہے ہیں؟",
  "form.step2.sub": "فہرست سے سامان چنیں یا اپنا شامل کریں۔",
  "form.step3.title": "چند آخری تفصیلات",
  "form.step3.sub": "یہ تخمینہ اور منصوبہ بہتر بناتی ہیں۔",
  "form.from": "کہاں سے",
  "form.to": "کہاں تک",
  "form.fromPh": "موجودہ شہر منتخب کریں",
  "form.toPh": "نیا شہر منتخب کریں",
  "form.distance": "تقریباً فاصلہ (کلومیٹر)",
  "form.distanceLocal": "اسی شہر کی منتقلی — مقامی ریٹ لاگو۔",
  "form.distanceAuto": "خودکار حساب؛ بہتر معلوم ہو تو بدل سکتے ہیں۔",
  "form.localMove": "مقامی منتقلی",
  "form.moveType": "منتقلی کی قسم",
  "form.date": "پسندیدہ تاریخ",
  "form.dateHelp": "موسمِ عروج (گرمی اور سال کے آخر) میں ریٹ ۱۰–۲۰٪ بڑھ سکتے ہیں۔",
  "form.items.selected": "منتخب",
  "form.items.addSuggested": "تجویز کردہ سامان شامل کریں",
  "form.items.clear": "سب ہٹائیں",
  "form.items.custom": "اپنا سامان شامل کریں",
  "form.items.customPh": "مثلاً پیانو، جنریٹر",
  "form.items.add": "شامل کریں",
  "form.items.added": "تجویز کردہ سامان شامل ہو گیا",
  "form.items.duplicate": "یہ سامان پہلے سے فہرست میں ہے",
  "form.items.remove": "ہٹائیں",
  "form.ready": "تخمینہ تیار ہے",
  "form.error": "کچھ غلط ہو گیا",
  "form.moveFallback": "منتقلی",
  "form.opt.packing": "پروفیشنل پیکنگ میٹریل",
  "form.opt.packingSub": "کارٹن، ببل ریپ اور کور (تجویز کردہ)",
  "form.opt.insurance": "ٹرانزٹ بیمہ (اختیاری)",
  "form.opt.insuranceSub": "سامان کی قیمت کا تقریباً ۱.۵٪",
  "form.opt.lift": "لفٹ موجود ہے",
  "form.opt.liftSub": "اٹھانے کی مزدوری کم کرتی ہے",
  "form.opt.floors": "سیڑھیاں / منزلیں",
  "form.opt.floorsWithLift": "لفٹ کے ساتھ ضروری نہیں",
  "form.opt.floorsHelp": "زیادہ منزلیں زیادہ خرچ",
  "form.review": "جائزہ",
  "form.review.route": "راستہ",
  "form.review.distance": "فاصلہ",
  "form.review.type": "قسم",
  "form.review.date": "تاریخ",
  "form.review.items": "سامان",
  "form.review.extras": "اضافی",
  "form.review.none": "کوئی نہیں",
  "form.back": "پیچھے",
  "form.continue": "آگے",
  "form.generate": "تخمینہ حاصل کریں",
  "form.generating": "حساب ہو رہا ہے…",
  "form.reset": "دوبارہ شروع کریں",

  "result.ready": "آپ کا تخمینہ اور منصوبہ",
  "result.range": "زیادہ امکان",
  "result.typicalRange": "عام حد",
  "result.categories": "خرچ کے حصے",
  "result.tab.breakdown": "تفصیل",
  "result.tab.factors": "کیا تبدیل کرتا ہے",
  "result.tab.plan": "منتقلی کا منصوبہ",
  "result.total": "کل",
  "result.save": "ڈیش بورڈ میں محفوظ کریں",
  "result.update": "محفوظ تخمینہ اپ ڈیٹ کریں",
  "result.saving": "محفوظ ہو رہا ہے…",
  "result.whatsapp": "وہاٹس ایپ پر شیئر",
  "result.pdf": "پی ڈی ایف ڈاؤن لوڈ",
  "result.copy": "خلاصہ کاپی کریں",
  "result.copied": "کاپی ہو گیا",
  "result.saved": "محفوظ",
  "result.ai": "اے آئی سے بہتر",
  "result.model": "قاعدے پر مبنی",
  "result.estimateIn": "تخمینہ",
  "result.disclaimer":
    "تخمینے مثال کے طور پر عام پاکستانی ریٹس پر مبنی ہیں — یہ کوٹیشن نہیں۔",
  "result.aiOffline":
    "اے آئی فی الحال آف لائن ہے، اس لیے یہ تخمینہ ہمارے شفاف بنیادی انجن سے بنایا گیا ہے۔ نمبر پھر بھی درست ہیں۔",
  "result.signInToSave":
    "یہ تخمینہ ڈیش بورڈ میں محفوظ کرنے کے لیے لاگ اِن کریں۔",
  "result.updated": "تخمینہ اپ ڈیٹ ہو گیا",
  "result.savedToDash": "تخمینہ ڈیش بورڈ میں محفوظ ہو گیا",
  "result.saveError": "تخمینہ محفوظ نہیں ہو سکا",
  "result.copiedToast": "تخمینہ کلپ بورڈ پر کاپی ہو گیا",
  "result.copyError": "کاپی نہیں ہو سکا",

  "result.rangeTitle": "آپ کے خرچ کی متوقع حد",
  "result.mostLikely": "زیادہ امکان",
  "result.source.ai": "اے آئی سے بہتر",
  "result.source.model": "بنیادی انجن",
  "checklist.title": "آپ کی منتقلی کی چیک لسٹ",
  "checklist.sub": "نشانات صرف اسی ڈیوائس پر محفوظ ہوتے ہیں۔",
  "checklist.c1": "موور کے ساتھ تاریخ تحریری طور پر طے کریں",
  "checklist.c2": "دو تین ریٹ لیں اور اس حد سے موازنہ کریں",
  "checklist.c3": "ٹرک اور پیکنگ عملہ بک کریں",
  "checklist.c4": "نازک سامان اور بجلی کے آلات الگ پیک کریں",
  "checklist.c5": "دستاویزات، نقدی اور زیور اپنے پاس رکھیں",
  "checklist.c6": "پتہ تبدیل کریں: شناختی کارڈ، یوٹیلیٹی، انٹرنیٹ",

  "confidence.label": "اعتماد",
  "confidence.high": "زیادہ",
  "confidence.medium": "درمیانہ",
  "confidence.low": "کم",
  "confidence.whatMissing": "کیا کم ہے",

  "calc.title": "ہم یہ حساب کیسے لگاتے ہیں",
  "calc.formula": "فارمولا",
  "calc.formula.body":
    "کل = نقل و حمل + پیکنگ میٹریل + مزدوری + لوڈنگ/ان لوڈنگ + بیمہ (اختیاری)۔",
  "calc.ratecard": "ریٹ کارڈ",
  "calc.ratecard.note":
    "یہ ریٹ عام پاکستانی مارکیٹ کی مثال ہیں — حقیقی مارکیٹ ڈیٹا نہیں۔",
  "calc.assumptions": "مفروضے",
  "calc.distanceAssumed": "فاصلہ شہروں کے نقاط سے لگایا گیا (سڑک عنصر ۱.۲۸)۔",
  "calc.distanceKnown": "آپ کا دیا ہوا فاصلہ استعمال ہو رہا ہے۔",

  "engine.bd.transport": "نقل و حمل / گاڑی",
  "engine.bd.packing": "پیکنگ میٹریل",
  "engine.bd.labour": "مزدوری (پیکنگ عملہ)",
  "engine.bd.loading": "لوڈنگ اور ان لوڈنگ",
  "engine.bd.insurance": "بیمہ (اختیاری)",
  "engine.bd.transport.local": "شہر کے اندر ٹرک اور ایندھن",
  "engine.bd.transport.intercity": "شہر سے شہر مال برداری",
  "engine.bd.packing.desc": "کارٹن، ببل ریپ، ٹیپ، گدے اور صوفے کے کور",
  "engine.bd.packing.skip": "چھوڑ دیا — آپ خود پیک کر رہے ہیں",
  "engine.bd.labour.desc": "تربیت یافتہ پیکر اور مددگار",
  "engine.bd.loading.lift": "لفٹ تک رسائی شامل",
  "engine.bd.loading.stair": "گراؤنڈ فلور / سیڑھیاں",
  "engine.bd.insurance.desc": "آپ کے سامان کا ٹرانزٹ کور",
  "engine.bd.insurance.skip": "منتخب نہیں — ذہنی سکون کے لیے شامل کریں",
  "engine.rc.transport": "نقل و حمل / گاڑی",
  "engine.rc.packing": "پیکنگ میٹریل",
  "engine.rc.labour": "مزدوری (پیکنگ عملہ)",
  "engine.rc.loading": "لوڈنگ اور ان لوڈنگ",
  "engine.rc.insurance": "بیمہ (اختیاری)",
  "engine.rc.basis.local": "شہر کے اندر ٹرک اور ایندھن",
  "engine.rc.basis.intercity": "شہر سے شہر مال برداری",
  "engine.rc.basis.packing": "کارٹن، ببل ریپ، ٹیپ اور کور",
  "engine.rc.basis.labour": "تربیت یافتہ پیکر اور مددگار",
  "engine.rc.basis.loading": "اندر باہر ڈھلائی",
  "engine.rc.basis.insurance": "ٹرانزٹ کور",
  "engine.conf.missing.distance": "درست فاصلہ",
  "engine.conf.missing.items": "آپ کے سامان کی فہرست",
  "engine.conf.missing.date": "منتقلی کی تاریخ",
  "engine.conf.missing.floors": "منزل اور لفٹ کی تفصیل",

  "quote.title": "کیا یہ ریٹ مناسب ہے؟",
  "quote.subtitle": "موور کا بتایا ہوا ریٹ لکھیں۔ ہم اُسے ہماری حد سے موازنہ کریں گے۔",
  "quote.placeholder": "مثلاً 65000",
  "quote.check": "ریٹ چیک کریں",
  "quote.clear": "ہٹائیں",
  "quote.verdict.fair": "یہ مناسب لگتا ہے",
  "quote.verdict.low": "شک کے قابل حد تک کم",
  "quote.verdict.high": "بہت زیادہ — سودے بازی کریں",
  "quote.msg.fair":
    "یہ عام حد کے اندر ہے۔ تحریری کوٹیشن مانگیں اور تصدیق کریں کہ کیا کچھ شامل ہے۔",
  "quote.msg.low":
    "عام حد سے کم۔ بہت سستے ریٹ بعد میں اضافی چارجز شامل کر دیتے ہیں — تصدیق کریں۔",
  "quote.msg.high":
    "عام حد سے زیادہ۔ سودے بازی کی گنجائش ہے — نیچے دیے سوالات استعمال کریں۔",
  "quote.questions": "رضامندی سے پہلے یہ پوچھیں",
  "quote.q1": "کیا یہ سب شامل ہے — نقل و حمل، پیکنگ، مزدوری اور لوڈنگ؟",
  "quote.q2": "کیا ٹرانزٹ بیمہ شامل ہے، اور نقصان پر کیا ہوگا؟",
  "quote.q3": "سیڑھیوں، لفٹ نہ ہونے، انتظار یا ٹول کے اضافی چارجز ہیں؟",
  "quote.position": "آپ کا ریٹ",
  "quote.low": "کم",
  "quote.high": "زیادہ",

  "auth.welcome": "خوش آمدید",
  "auth.loginSub": "اپنے منتقلی کے تخمینے محفوظ کرنے کے لیے لاگ اِن کریں۔",
  "auth.createTitle": "اپنا اکاؤنٹ بنائیں",
  "auth.signupSub": "کئی تخمینے محفوظ کریں اور اپنے منصوبے کبھی بھی دیکھیں۔",
  "auth.google": "گوگل سے جاری رکھیں",
  "auth.or": "یا",
  "auth.email": "ای میل",
  "auth.password": "پاس ورڈ",
  "auth.create": "اکاؤنٹ بنائیں",
  "auth.login": "لاگ اِن",
  "auth.haveAccount": "پہلے سے اکاؤنٹ ہے؟",
  "auth.newHere": "شفت ساتھی پر نئے ہیں؟",
  "auth.createLink": "اکاؤنٹ بنائیں",
  "auth.welcomeToast": "شفت ساتھی میں خوش آمدید!",
  "auth.confirmEmail": "اپنا اکاؤنٹ تصدیق کرنے کے لیے ای میل دیکھیں۔",
  "auth.welcomeBackToast": "خوش آمدید!",
  "auth.failed": "تصدیق ناکام",
  "auth.googleFailed": "گوگل سائن اِن شروع نہیں ہو سکا",

  "dash.title": "آپ کا ڈیش بورڈ",
  "dash.signedIn": "لاگ اِن بطور",
  "dash.newEstimate": "نیا تخمینہ",
  "dash.saved": "محفوظ تخمینے",
  "dash.combined": "کل مالیت",
  "dash.aiAssisted": "اے آئی کی مدد سے",
  "dash.noEstimates": "ابھی کوئی تخمینہ نہیں",
  "dash.noEstimatesSub": "اپنا پہلا تخمینہ بنائیں، وہ یہاں آ جائے گا۔",
  "dash.loadError":
    "آپ کے تخمینے لوڈ نہیں ہو سکے۔ یقینی بنائیں کہ ڈیٹا بیس اسکیما چل چکا ہے۔",
  "dash.viewPlan": "منصوبہ دیکھیں",
  "dash.reestimate": "دوبارہ تخمینہ",
  "dash.range": "حد",
  "dash.itemLines": "سامان کی سطریں",
  "dash.savedOn": "محفوظ",
  "dash.configTitle": "سپا بیس کنفیگر نہیں",
  "dash.configBody":
    "اکاؤنٹ اور ڈیش بورڈ فعال کرنے کے لیے سپا بیس کی تفصیلات شامل کریں اور اسکیما چلائیں۔",
  "dash.estimateWithout": "بغیر اکاؤنٹ تخمینہ لیں",

  "moves.title": "محفوظ تخمینہ",
  "moves.back": "ڈیش بورڈ",

  "delete.label": "حذف کریں",
  "delete.title": "یہ تخمینہ حذف کریں؟",
  "delete.body":
    "یہ تخمینہ اور اس کا منصوبہ ہمیشہ کے لیے حذف ہو جائے گا۔ یہ عمل واپس نہیں ہو سکتا۔",
  "delete.cancel": "منسوخ",
  "delete.confirm": "حذف کریں",
  "delete.done": "تخمینہ حذف ہو گیا",
  "delete.error": "حذف نہیں ہو سکا",

  "user.account": "اکاؤنٹ",
  "user.signedInAs": "لاگ اِن بطور",
  "user.newEstimate": "نیا تخمینہ",
  "user.signOut": "لاگ آؤٹ",
  "user.signedOut": "لاگ آؤٹ ہو گئے",
  "user.signOutError": "لاگ آؤٹ نہیں ہو سکا",

  "theme.toggle": "تھیم تبدیل کریں",

  "box.yourMove": "آپ کی منتقلی",
  "box.sample": "نمونہ",
  "box.sampleNote": "دو بیڈ روم منتقلی کا مثال تخمینہ۔",
  "misc.cities": "اہم شہروں میں دستیاب",
  "misc.more": "مزید",
};

export const dict: Record<Lang, Strings> = { en, ur };

export type TKey = keyof typeof en;

export function translate(lang: Lang, key: TKey): string {
  return dict[lang]?.[key] ?? dict.en[key] ?? String(key);
}
