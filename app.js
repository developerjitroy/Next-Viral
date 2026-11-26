/* Next Viral — public dashboard.
   All account data comes from the API at runtime. No demo data, no
   hardcoded numbers, no hardcoded accounts: only the logged-in
   account is ever shown. EN default + BN switch, Light/Dark toggle.
   W4 design spec + W3 F7/F8/F9 implemented here. W6 owns this file.
   Markup/ids follow W5's index.html (data-i18n keys, status pill,
   dashboard notice, error details). This file never edits HTML/CSS. */

const API_BASE = "https://next-viral-api.next-viral.workers.dev";
const LOGIN_URL = API_BASE + "/auth/login";
const MEDIA_PAGE_LIMIT = 25;
const MEDIA_MAX_LIMIT = 100;

const $ = (id) => document.getElementById(id);
const $$ = (sel, root) => Array.from((root || document).querySelectorAll(sel));

/* ------------------------------------------------------------------ */
/* i18n — every visible string, EN + BN. Keys match W5's data-i18n   */
/* attributes in index.html, so applyLang() drives the markup.       */
/* Single language on screen; no bilingual pairs.                     */
/* ------------------------------------------------------------------ */
const STRINGS = {
  en: {
    "content.b2n.age0": "0–7 days",
    "content.b2n.age1": "8–30 days",
    "content.b2n.age2": "31–90 days",
    "content.b2n.age3": "Over 90 days",
    "content.b2n.ageColAge": "Post age",
    "content.b2n.ageNote": "Median views per day, grouped by how old the post is. Older posts had more time — views per day keeps the comparison fair.",
    "content.b2n.ageTitle": "Views per day by post age",
    "content.b2n.colGroup": "Group",
    "content.b2n.colMedEr": "Median ER",
    "content.b2n.colMedVpd": "Median views / day",
    "content.b2n.colPosts": "Posts",
    "content.b2n.colShare": "Share",
    "content.b2n.depthMedian": "Median comments / 100 likes",
    "content.b2n.depthNote": "Comments per 100 likes (median). More comments per like means people talk, not just tap.",
    "content.b2n.depthTitle": "Conversation depth",
    "content.b2n.depthTop": "Top posts by comments / 100 likes",
    "content.b2n.emojiNote": "Median engagement rate of posts with at least one emoji in the caption vs without.",
    "content.b2n.emojiTitle": "Emoji in captions",
    "content.b2n.emojiWith": "With emoji",
    "content.b2n.emojiWithout": "Without emoji",
    "content.b2n.mentionsNote": "Median engagement rate of posts that mention another account vs posts that mention nobody.",
    "content.b2n.mentionsTitle": "@-mentions in captions",
    "content.b2n.mentionsWith": "Mentions someone",
    "content.b2n.mentionsWithout": "Mentions nobody",
    "content.b2n.mixNote": "Share of your synced posts by format. Compare with Reach mix on the Overview tab — what you publish most is not always what reaches most.",
    "content.b2n.mixTitle": "What you publish",
    "content.b2n.momentumNote": "Median views per day of your 5 newest posts vs your 5 oldest posts. Views per day removes the age advantage.",
    "content.b2n.momentumOlder": "5 oldest posts",
    "content.b2n.momentumRecent": "5 newest posts",
    "content.b2n.momentumTitle": "Momentum — recent vs older posts",
    "content.b2n.momentumVerdict": "Recent {a} vs older {b} views / day",
    "content.b2n.noInsights": "Not yet available — per-post insights are needed.",
    "content.b2n.noPosts": "No posts yet.",
    "content.b2n.notEnough": "Not enough data — at least 2 posts are needed in a group.",
    "content.b2n.streakCurrent": "Current streak",
    "content.b2n.streakLongest": "Longest streak",
    "content.b2n.streakNote": "Consecutive weeks with at least one post (IST weeks start Monday). A missed week breaks the streak.",
    "content.b2n.streakTitle": "Posting streak",
    "content.b2n.streakWeeks": "{n} weeks",
    "content.b2n.tagsNote": "Median engagement rate of posts with hashtags vs without. A difference from 1–2 posts proves nothing.",
    "content.b2n.tagsTitle": "Hashtags on or off",
    "content.b2n.tagsWith": "With hashtags",
    "content.b2n.tagsWithout": "Without hashtags",
    "dash.b2n.discoveryRate": "Profile views per follower (30 days)",
    "dash.b2n.engaged": "Accounts engaged (30 days)",
    "dash.b2n.engagedNA": "Not yet available — Instagram did not return this metric for this account.",
    "dash.b2n.mileDays": "Est. days at current rate",
    "dash.b2n.mileNext": "Next milestone",
    "dash.b2n.mileNote": "Estimate only, not a guarantee — the rate can change any day.",
    "dash.b2n.mileRemaining": "Followers to go",
    "dash.b2n.notSynced": "Not yet synced — needs at least 2 snapshots.",
    "dash.b2n.perDay": "per day",
    "dash.b2n.reachPerFollower": "Reach per follower (30 days)",
    "dash.b2n.reachTitle": "Reach & discovery",
    "dash.b2n.totalInteractions": "Total interactions (30 days)",
    "dash.b2n.vel30": "Last 30 days / day",
    "dash.b2n.vel7": "Last 7 days / day",
    "dash.b2n.velAccel": "Change vs previous 30 days",
    "dash.b2n.velAll": "All time / day",
    "dash.b2n.velocityNote": "Followers per day from your snapshot history. A rate needs at least 2 snapshots.",
    "dash.b2n.velocityTitle": "Growth velocity",
    "history.b2n.bestDays": "Best days",
    "history.b2n.bestWorstNote": "Largest single-day follower changes in your snapshot history. One day can be a post, a share, or just noise.",
    "history.b2n.bestWorstTitle": "Best & worst follower days",
    "history.b2n.bioAfter": "7 days after",
    "history.b2n.bioBefore": "7 days before",
    "history.b2n.bioNoChange": "No bio change found in the saved history.",
    "history.b2n.bioNotSaved": "Not yet synced — no bio has been saved in snapshots yet.",
    "history.b2n.bioNote": "When your bio changed, and follower change in the 7 days before vs the 7 days after. Bio history only comes from snapshots that carry a bio.",
    "history.b2n.bioTitle": "Bio change tracker",
    "history.b2n.coverageLatest": "Latest snapshot",
    "history.b2n.coverageMissing": "Missing days",
    "history.b2n.coverageNote": "How much snapshot history you actually have. Missing days are days with no snapshot saved.",
    "history.b2n.coverageRange": "Range",
    "history.b2n.coverageSnapshots": "Snapshots saved",
    "history.b2n.coverageTitle": "History coverage",
    "history.b2n.notSynced": "Not yet synced — no snapshots have been saved yet.",
    "history.b2n.periodCol": "Window",
    "history.b2n.periodDays": "{n} days ago",
    "history.b2n.periodNote": "Followers now vs 30, 60 and 90 days ago, from snapshots. A window shows only when a snapshot that old exists.",
    "history.b2n.periodTitle": "30 / 60 / 90-day growth",
    "history.b2n.worstDays": "Worst days",
    "status.notConnected": "Not connected",
    "status.checking": "Checking…",
    "status.connected": "Connected as @{username}",
    "header.connect": "Connect Instagram",
    "header.refresh": "Refresh",
    "header.disconnect": "Disconnect",
    "disconnect.notAvailable": "Disconnect isn't available yet — the logout service isn't live. Your session is still connected.",
    "disconnect.failed": "Disconnect didn't work — please try again.",
    "disconnect.stillConnected": "Disconnect didn't finish — you're still connected. Please try again.",
    "disconnect.done": "Disconnected. Your saved session, token and snapshots were deleted.",
    "header.themeToggle": "Switch theme",
    "loading.checking": "Checking connection…",
    "loading.profile": "Loading your profile…",
    "loading.posts": "Loading your posts…",
    "loading.slow": "Still loading — your connection is slow. Please wait a moment…",
    "loading.retrying": "That was slow — trying again…",
    "profile.errRefresh": "Couldn't refresh your profile — showing the last saved copy. Check your connection and try again.",
    "connect.title": "Connect Instagram",
    "connect.intro":
      "Connect your Instagram Business or Creator account to see your live profile and posts. You sign in on Meta's own screen — your password is never stored here.",
    "connect.cta": "Connect Instagram",
    "connect.after": "After connecting, you'll return here automatically.",
    "connect.beforeTitle": "Before you connect",
    "connect.before1": "Only Business or Creator accounts can connect — personal accounts can't.",
    "connect.before2": "Right now, only accounts added as testers can log in.",
    "connect.before3": "Your data stays yours — only your account is shown here.",
    "connect.whyTitle": "Why can't everyone connect yet?",
    "connect.whyBody":
      "Connecting any Instagram account needs Advanced Access for each permission, which needs a verified business — and this app's owner has no registered business.",
    "connect.checkAgain": "I've connected — check again",
    "stats.followers": "Followers",
    "stats.following": "Following",
    "stats.posts": "Posts",
    "posts.title": "Recent posts",
    "posts.empty": "No recent posts found. Posts will appear here after you publish.",
    "posts.count": "{n} posts",
    "posts.countNote": "Profile shows {profile} · {shown} posts loaded",
    "posts.viewOnInstagram": "View on Instagram",
    "posts.collab": "Collab",
    "posts.loadMore": "Load more posts",
    "posts.showingRecent": "Showing the {n} most recent posts.",
    "posts.errLoad": "Couldn't load your posts — try again",
    "posts.errAuth": "Your Instagram login needs refreshing — please connect again.",
    "posts.thumbUnavailable": "Thumbnail unavailable",
    "posts.totals": "Total across {n} posts: {likes} likes · {comments} comments",
    "posts.viewsReachNA": "Views / reach: Not yet available",
    "posts.viewsLabel": "Views",
    "posts.reachLabel": "Reach",
    "profile.lastSync": "Last sync: {date}",
    "common.tryAgain": "Try again",
    "common.connectAgain": "Connect Instagram again",
    "error.title": "Something went wrong",
    "error.body": "We couldn't load your Instagram data right now.",
    "error.details": "Technical details",
    "error.connectAgain": "Connect Instagram again",
    "load.errSession": "Couldn't check your connection. Please try again.",
    "load.errNetwork":
      "You're offline or the connection failed. Please check your internet and try again.",
    "load.errLoad":
      "Couldn't load your Instagram data right now. Your login is fine — please try again.",
    "session.reasonUnresolved":
      "Your last login didn't finish — please log in again and allow all permissions.",
    "session.reasonNoToken": "Your login didn't save an Instagram token — please log in again.",
    "footer.tagline": "Next Viral — your Instagram data, live from the Instagram Graph API.",
    "footer.privacy": "Privacy",
    "footer.terms": "Terms",
    "footer.dataDeletion": "Data deletion",
    "dash.charts.engagement": "Engagement per day — last 30 days",
    "dash.charts.engagementLabel": "Engagement",
    "dash.charts.notEnoughData": "Not enough daily data to draw this graph yet.",
    "dash.charts.reachLabel": "Reach (dashed)",
    "dash.charts.title": "Graphs",
    "dash.charts.viewsLabel": "Views",
    "dash.charts.viewsReach": "Views & reach — last 30 days",
    "dash.common.noData": "No data yet",
    "dash.common.notAvailable": "Not yet available",
    "dash.common.notSynced": "Not yet synced",
    "dash.common.perDay": "/ day",
    "dash.common.reasonHistory": "Needs snapshot history — history appears after the first daily snapshot.",
    "dash.common.reasonMediaInsights": "Per-post insights aren't available for these posts yet — they appear after the next 30-minute sync.",
    "dash.common.reasonMetric": "Instagram didn't return this metric for this account.",
    "dash.common.vsPrev": "vs previous {n} days",
    "dash.daily.avgReach": "Avg daily reach",
    "dash.daily.avgViews": "Avg daily views",
    "dash.daily.bestDay": "Best day",
    "dash.daily.engagement": "Engagement (last 30 days)",
    "dash.daily.er": "Engagement rate",
    "dash.daily.erNote": "Interactions ÷ reach. Falls back to ÷ followers when reach is missing.",
    "dash.daily.profileViews": "Profile views (last 30 days)",
    "dash.daily.reach": "Reach (last 30 days)",
    "dash.daily.title": "Daily numbers",
    "dash.daily.views": "Views (last 30 days)",
    "dash.demo.followers": "Follower demographics",
    "dash.demo.notAvailableNote": "Needs 100+ followers, and Instagram only returns the top values.",
    "dash.demo.reached": "Reached-audience demographics",
    "dash.demo.title": "Audience",
    "trackC.title": "More data",
    "trackC.dashboard.title": "Instagram dashboard figures",
    "trackC.demo.engaged": "Engaged-audience demographics",
    "trackC.demo.online": "Followers online (by hour)",
    "trackC.demo.onlinePeak": "Peak {hour}:00 — {count} online",
    "trackC.stories.title": "Stories",
    "trackC.stories.empty": "No stories in the last 48 hours.",
    "trackC.stories.live": "Live now",
    "trackC.stories.captured": "Captured",
    "trackC.stories.expired": "Expired on Instagram — last captured snapshot",
    "trackC.stories.views": "Views",
    "trackC.stories.reach": "Reach",
    "trackC.stories.loadInsights": "Load story insights",
    "trackC.hashtag.title": "Hashtag search",
    "trackC.hashtag.placeholder": "Hashtag without #",
    "trackC.hashtag.search": "Search",
    "trackC.hashtag.budget": "Hashtags used in the last 7 days",
    "trackC.hashtag.noAuthor": "Author names are not shown — Meta does not return them for hashtag posts.",
    "trackC.dm.title": "Messages (read-only)",
    "trackC.dm.load": "Load inbox",
    "trackC.dm.note": "Read-only — messages are never sent from here.",
    "trackC.dm.empty": "No conversations.",
    "trackC.dm.messagesNote": "Only the 20 most recent messages can be read.",
    "trackC.dm.back": "Back to inbox",
    "trackC.nya.title": "Not yet available",
    "trackC.nya.impressions": "Impressions — Not yet available. Meta removed impressions on 21 Apr 2025; Views is the replacement.",
    "trackC.nya.website": "Website taps — Not yet available. Meta removed website_clicks; profile contact-button taps are shown above. Bio-link taps are not exposed by Instagram.",
    "trackC.reels.avgWatch": "Avg watch",
    "dash.growth.avgDaily": "Avg daily change",
    "dash.growth.bestDay": "Best day",
    "dash.growth.followersNow": "Followers now",
    "dash.growth.followersTrend": "Follower trend over time",
    "dash.growth.reachChange": "Reach change (30 days)",
    "dash.growth.title": "Growth rate",
    "dash.growth.viewsChange": "Views change (30 days)",
    "dash.lastUpdated": "Last updated: {date}",
    "dash.mix.byFormat": "Posts by format (last 25)",
    "dash.mix.carousel": "Carousels",
    "dash.mix.image": "Photos",
    "dash.mix.postsCount": "{n} posts",
    "dash.mix.reachNotAvailable": "Reach by format needs per-post reach, which isn't available yet — post counts by format are shown instead.",
    "dash.mix.reel": "Reels",
    "dash.mix.title": "Reach mix",
    "dash.profile.bestDay": "Best day",
    "dash.profile.clicks": "Profile contact-button taps (30 days)",
    "dash.profile.clicksNote": "Contact-button taps only — clicks on the link in your bio can't be measured.",
    "dash.profile.conversion": "Profile visits → follows",
    "dash.profile.conversionNote": "Needs new-follower counts per day from snapshot history, which isn't available yet.",
    "dash.profile.title": "Profile views & clicks",
    "dash.profile.viewsAvg": "Avg profile views / day",
    "dash.profile.viewsTotal": "Profile views (30 days)",
    "dash.refreshFailed": "Refresh failed — showing the last loaded numbers.",
    "dash.refreshNow": "Refresh now",
    "dash.rising.byViewsDay": "Ranked by views per day",
    "dash.rising.notAvailableNote": "Needs views per post, which the Worker doesn't return yet.",
    "dash.rising.title": "Rising posts",
    "dash.sessionExpired": "Your Instagram session expired — please connect again.",
    "dash.snapshot.notAvailable": "Snapshot history isn't available yet — it appears after the first daily snapshot is saved.",
    "dash.snapshot.note": "Once the first snapshot is saved, follower trends, weekly reports and alerts will appear here.",
    "dash.conversion.noData": "No data — no profile visits in this period.",
    "dash.conversion.notSynced": "Not yet synced — needs snapshot history.",
    "dash.conversion.value": "{pct}% of profile visits became follows ({n} new follows ÷ {visits} visits)",
    "dash.snapshot.notSynced": "Not yet synced — no snapshots yet. History starts after the first daily snapshot.",
    "dash.snapshot.ready": "Last snapshot {date} · {followers} followers",
    "dash.trend.bestDay": "Best day: {date} ({change})",
    "dash.trend.change": "{change} in the last {days} days",
    "dash.trend.notAvailable": "Not yet available — snapshot history could not be read.",
    "dash.trend.notSynced": "Not yet synced — follower history starts after the first daily snapshot.",
    "dash.weekly.followers": "Followers {change} in the last 7 days",
    "dash.snapshot.title": "Daily snapshot",
    "dash.subtitle": "Your daily numbers, weekly growth and top posts — live from your connected account.",
    "dash.tabs.comments": "Comments",
    "dash.tabs.content": "Content",
    "dash.tabs.history": "History",
    "dash.tabs.notReady": "This section isn't available yet.",
    "dash.tabs.notReadyNote": "It is built by its own section builder and will appear here once integrated. Nothing is shown from made-up data.",
    "dash.tabs.overview": "Overview",
    "dash.tabs.reports": "Reports",
    "dash.tabs.settings": "Settings",
    "dash.tabs.trends": "Trends",
    "dash.title": "Dashboard",
    "dash.top.byEr": "Ranked by engagement rate",
    "dash.top.byLikesNote": "Ranked by likes + comments — per-post reach isn't available yet, so engagement rate per post can't be calculated.",
    "dash.top.comments": "comments",
    "dash.top.empty": "No posts with engagement data yet.",
    "dash.top.erLabel": "ER",
    "dash.top.fromRecent": "From the {n} most recent posts",
    "dash.top.likes": "likes",
    "dash.top.title": "Top posts",
    "dash.top.views": "views",
    "dash.top.viewsPerDay": "views/day",
    "dash.unfollows.follows": "New follows (30 days)",
    "dash.unfollows.net": "Net follows (30 days)",
    "dash.unfollows.note": "Counts only — who unfollowed is never shown.",
    "dash.unfollows.title": "Follows & unfollows",
    "dash.unfollows.unfollows": "Unfollows (30 days)",
    "dash.updating": "Updating…",
    "dash.weekly.avgDailyChange": "Avg daily change (views)",
    "dash.weekly.followersNote": "Weekly follower growth needs snapshot history, which isn't available yet — only today's follower count can be shown.",
    "dash.weekly.reachChange": "Reach change",
    "dash.weekly.reachTotal": "Reach, last 7 days",
    "dash.weekly.title": "Weekly growth",
    "dash.weekly.viewsChange": "Views change",
    "dash.weekly.viewsTotal": "Views, last 7 days",
    "content.bestHour": "Best hour",
    "content.bestSlots": "Best slots",
    "content.bestSlotsNone": "—",
    "content.bestTimeBasis": "Based on engagement (likes + comments) per post, in IST. This is not reach-based ER — per-post reach is not available yet — so treat it as a suggestion only, never a guarantee.",
    "content.bestTimeConfidence": "Confidence",
    "content.bestTimeDays": "Days of data",
    "content.bestTimeSample": "Posts used",
    "content.bestTimeTitle": "Best time to post",
    "content.bestWeekday": "Best weekday",
    "content.captionLength.bucket.long": "Long — over 150 characters",
    "content.captionLength.bucket.medium": "Medium — 50–150 characters",
    "content.captionLength.bucket.short": "Short — under 50 characters",
    "content.captionLength.bucketsTitle": "By caption length",
    "content.captionLength.ctaNote": "CTA is detected by keyword guess only — words like “link in bio”, “comment”, “share”, “save”, “follow”, “DM”, “link”. This is a guess, not a certainty.",
    "content.captionLength.ctaTitle": "Call to action (CTA)",
    "content.captionLength.ctaWith": "With CTA",
    "content.captionLength.ctaWithout": "Without CTA",
    "content.captionLength.empty": "No posts to analyse yet.",
    "content.captionLength.medianLabel": "median",
    "content.captionLength.metricEng": "ER is not available yet, so the median shown is engagement (likes + comments).",
    "content.captionLength.metricEr": "Median shown is ER (engagement rate).",
    "content.captionLength.note": "Caption length in characters (hashtags included). Short: under 50 characters. Medium: 50–150 characters. Long: over 150 characters.",
    "content.captionLength.notEnough": "Not enough data",
    "content.captionLength.posts": "{n} posts",
    "content.captionLength.title": "Caption length & CTA",
    "content.captionDrafts.copied": "Copied",
    "content.captionDrafts.copy": "Copy",
    "content.captionDrafts.copyFailed": "Copy failed — select the text and copy it manually.",
    "content.captionDrafts.empty": "Not yet synced",
    "content.captionDrafts.fromBest": "From your best post",
    "content.captionDrafts.fromTemplate": "From your saved template",
    "content.captionDrafts.fromWords": "From your best caption words",
    "content.captionDrafts.note": "Template-based drafts from your own best captions and saved templates. Drafts only — nothing is posted from here.",
    "content.captionDrafts.patternNew": "New post: {words}",
    "content.captionDrafts.patternQuestion": "{word} — what do you think?",
    "content.captionDrafts.templatesCount": "{n} saved templates",
    "content.captionDrafts.title": "Caption draft suggestions",
    "content.colAvgComments": "Avg comments",
    "content.colAvgEng": "Avg engagement",
    "content.colAvgEr": "Avg ER",
    "content.colAvgLikes": "Avg likes",
    "content.colAvgViews": "Avg views",
    "content.colBestPost": "Best post",
    "content.colDaySlot": "Day / slot",
    "content.colMedianEng": "Median engagement",
    "content.colPosts": "Posts",
    "content.colRank": "Rank",
    "content.colTotalViews": "Total views",
    "content.colType": "Type",
    "content.colWeekday": "Weekday",
    "content.confHigh": "High",
    "content.confLow": "Low",
    "content.confMedium": "Medium",
    "content.engLabel": "engagement {n}",
    "content.erUnavailable": "ER —",
    "content.filterAll": "All",
    "content.filterCarousels": "Carousels",
    "content.filterImages": "Images",
    "content.filterPosts": "Posts",
    "content.filterReels": "Reels",
    "content.gapPerPostInsights": "Per-post reach, views, saves and shares — needs a per-post insights endpoint.",
    "content.gapReachPrediction": "Reach prediction for the next post — needs per-post reach history.",
    "content.gapSavedShared": "Top saved & shared ranking — needs per-post saves and shares.",
    "content.gapStoryInsights": "Story analytics and navigation — needs a story-insights endpoint; stories expire after 24 hours.",
    "content.gapWatchTime": "Reel watch time (average / total) — needs the reel watch-time metrics to be accepted.",
    "content.hashtagEmpty": "No hashtags in your captions yet.",
    "content.hashtagNote": "Taken only from your own captions. There is no Instagram-wide hashtag search here, so no hashtag beyond your own posts is measured — past averages only, never a reach promise.",
    "content.hashtagQuota": "Hashtag-search quota",
    "content.hashtagQuotaUsed": "0 of 30 used (rolling 7 days)",
    "content.hashtagTitle": "Hashtags",
    "content.heatmapNote": "Each cell shows the median engagement (likes + comments) of posts published in that weekday × 3-hour IST slot. Empty cells mean no posts in that slot — never 0.",
    "content.intro": "Your posts, ranked from your own data. No demo numbers — anything we cannot measure yet shows as “—”.",
    "content.nicheEmpty": "Not enough posts to form a niche yet.",
    "content.nicheNote": "A theme becomes its own niche only when it appears in 3 or more posts. Ranked by median engagement; the top 6 are shown. Trend signal is always “none” here — no hashtag search is logged.",
    "content.nicheTitle": "Niche clusters",
    "content.notYetTitle": "Not yet available",
    "content.postsInNiche": "{n} posts",
    "content.reelsVsPostsNote": "Average views decide the comparison. If the averages differ by less than 5%, the result is “equal”.",
    "content.prePublish.benchmark": "Benchmarks from your {n} published posts.",
    "content.prePublish.captionLabel": "Caption length (characters)",
    "content.prePublish.ctaLabel": "Includes a call to action",
    "content.prePublish.formatCarousel": "Carousel",
    "content.prePublish.formatLabel": "Format",
    "content.prePublish.formatPhoto": "Photo",
    "content.prePublish.formatReel": "Reel",
    "content.prePublish.hashtagsLabel": "Hashtags (0–30)",
    "content.prePublish.itemCaption": "Caption length",
    "content.prePublish.itemCta": "Call to action",
    "content.prePublish.itemFormat": "Format",
    "content.prePublish.itemHashtags": "Hashtags",
    "content.prePublish.itemSlot": "Time slot (IST)",
    "content.prePublish.note": "Pick the plan for your next post. Each item is scored from your own published posts — a checklist hint only, never a promise.",
    "content.prePublish.notEnough": "Not enough history yet — at least 5 posts with engagement are needed before this check can score.",
    "content.prePublish.probabilityLabel": "Likelihood, not a guarantee",
    "content.prePublish.reasonAbove": "Above your overall median",
    "content.prePublish.reasonBelow": "Below your overall median",
    "content.prePublish.reasonCtaFlat": "In your history a call to action makes little difference",
    "content.prePublish.reasonCtaNo": "No call to action chosen",
    "content.prePublish.reasonCtaYes": "Posts with a call to action do better in your history",
    "content.prePublish.reasonDetailBest": "Median engagement {n} · best {m}",
    "content.prePublish.reasonDetailCta": "Median engagement {n} · without a call to action {m}",
    "content.prePublish.reasonDetailOverall": "Median engagement {n} · overall median {m}",
    "content.prePublish.reasonHigh": "Close to your best",
    "content.prePublish.reasonLow": "Well below your best",
    "content.prePublish.reasonMid": "About half of your best",
    "content.prePublish.reasonNear": "Near your overall median",
    "content.prePublish.reasonThin": "Too few matching posts to judge — scored in the middle",
    "content.prePublish.reasonTop": "Your best in your history",
    "content.prePublish.reasonWeak": "Well below your overall median",
    "content.prePublish.score": "Score {n} / 89",
    "content.prePublish.slotLabel": "Time slot (IST)",
    "content.prePublish.title": "Pre-publish virality check",
    "content.reelsVsPostsTitle": "Reels vs Posts",
    "content.sampleDays": "{n} days",
    "content.samplePosts": "{n} posts",
    "content.scoreLabel": "Score {n}",
    "content.slotLabel": "{start}–{end}",
    "content.sortBy": "Sort by",
    "content.sortComments": "Comments",
    "content.sortEngagement": "Engagement",
    "content.sortEr": "Engagement rate",
    "content.sortLikes": "Likes",
    "content.sortViews": "Views",
    "content.stateLoadFailed": "Your posts could not be loaded right now.",
    "content.stateLoading": "Loading your posts…",
    "content.stateNotConnected": "Connect Instagram to see your content.",
    "content.stateNotEnoughPosts": "Not enough history yet — post at least 10 times and this will appear.",
    "content.storyExpired": "Story expired — metrics are no longer shown after 24 hours.",
    "content.storyTitle": "Stories",
    "content.storyUnavailable": "No story insights right now — stories are saved for 24 hours only, so expired stories never show metrics.",
    "content.tagCount.best": "Suggested group: {bucket} hashtags — median ER {er}. A suggestion, not a guarantee.",
    "content.tagCount.bestNone": "No group has enough posts yet to suggest one.",
    "content.tagCount.bucket0": "0",
    "content.tagCount.bucket1": "1–3",
    "content.tagCount.bucket2": "4–6",
    "content.tagCount.bucket3": "7–10",
    "content.tagCount.bucket4": "11+",
    "content.tagCount.colBucket": "Hashtags",
    "content.tagCount.colMedEr": "Median ER",
    "content.tagCount.colMedReach": "Median reach",
    "content.tagCount.colPosts": "Posts",
    "content.tagCount.empty": "No posts yet.",
    "content.tagCount.note": "Your posts grouped by how many hashtags their captions have. Median reach and median ER per group come from your own per-post insights — past performance only, never a promise.",
    "content.tagCount.thin": "Not enough data",
    "content.tagCount.title": "Hashtag count optimizer",
    "content.tagCount.unavailable": "Not yet available — per-post insights are needed",
    "content.title": "Content",
    "content.topEmpty": "No posts found.",
    "content.topNote": "Ranked by engagement (likes + comments). Views, reach and ER need per-post insights, which are not available yet.",
    "content.topTitle": "Top content",
    "content.trendNone": "Trend: none",
    "content.tryAgain": "Try again",
    "content.updated": "Last updated {date}",
    "content.verdictEqual": "Equal — average views differ by less than 5%.",
    "content.verdictInsufficient": "Not enough data — average views are not available yet.",
    "content.verdictPostsHigher": "Posts higher on average views.",
    "content.verdictReelsHigher": "Reels higher on average views.",
    "content.viralityNote": "Score 0–100, describing past performance only — never a promise of future virality. Needs per-post reach and views; without them the score stays “—”.",
    "content.viralityTitle": "Virality Score",
    "content.viralityUnavailable": "Not yet available — per-post insights are needed for this score.",
    "content.wordsEmpty": "No caption words to rank yet.",
    "content.wordsNote": "Words from your own captions, ranked by average engagement. Short words, numbers and common stopwords are left out.",
    "content.wordsTitle": "Caption words",
    "content.consistency.colBar": "Posts per week",
    "content.consistency.colWeek": "Week starting",
    "content.consistency.notSynced": "Not yet synced",
    "content.consistency.note": "Posts per week over the last 8 weeks, in IST (weeks start Monday). Score = weeks with at least 1 post ÷ weeks shown × 100.",
    "content.consistency.score": "Consistency score",
    "content.consistency.title": "Posting consistency",
    "content.consistency.weeksOfData": "{n} weeks of data",
    "content.worstSlot": "Weakest slot",
    "content.bestFormat.carousel": "Carousel",
    "content.bestFormat.colBestSlot": "Best slot (IST)",
    "content.bestFormat.colFormat": "Format",
    "content.bestFormat.colMedian": "Median",
    "content.bestFormat.colPosts": "Posts in slot",
    "content.bestFormat.metricEng": "median engagement {n}",
    "content.bestFormat.metricVpd": "median views/day {n}",
    "content.bestFormat.note": "Each format is measured separately, in 3-hour IST slots. When views are available the score is median views per day (age-normalised); otherwise it is median engagement (likes + comments) compared within the same age band, so an older post does not win just for being older. At least 2 posts per format are needed. Suggestion only — never a guarantee.",
    "content.bestFormat.notEnough": "Not enough data yet — at least 2 posts of this format are needed.",
    "content.bestFormat.photos": "Photos",
    "content.bestFormat.reels": "Reels",
    "content.bestFormat.title": "Best time per format",
    "content.ratiosComments": "Comments / reach",
    "content.ratiosLikes": "Likes / reach",
    "content.ratiosMedian": "Median",
    "content.ratiosNote": "Each ratio is that count divided by reach, shown as a percentage. Reach is the denominator for every ratio.",
    "content.ratiosSample": "{n} posts",
    "content.ratiosSaves": "Saves / reach",
    "content.ratiosShares": "Shares / reach",
    "content.ratiosTitle": "Like / Comment / Share / Save ratios",
    "content.ratiosTopComments": "Top posts by comments / reach",
    "content.ratiosTopEmpty": "No posts with reach data for this ratio yet.",
    "content.ratiosTopLikes": "Top posts by likes / reach",
    "content.ratiosTopSaves": "Top posts by saves / reach",
    "content.ratiosTopShares": "Top posts by shares / reach",
    "content.ratiosUnavailable": "Not yet available — per-post insights are needed for these ratios.",
    "calendar.busiestDay": "Busiest day",
    "calendar.calNote": "Dates are in IST. A day with no posts is left blank — never 0. Only the first 100 synced posts are shown (the /api/media limit).",
    "calendar.dayEmpty": "No posts on this day.",
    "calendar.dayFri": "Fri",
    "calendar.dayMon": "Mon",
    "calendar.daySat": "Sat",
    "calendar.daySun": "Sun",
    "calendar.dayThu": "Thu",
    "calendar.dayTitle": "Posts on {date}",
    "calendar.dayTue": "Tue",
    "calendar.dayWed": "Wed",
    "calendar.draftsTitle": "Scheduled & drafts",
    "calendar.draftsUnavailable": "Not yet available — there is no endpoint to save or read scheduled posts and drafts yet, so nothing is shown here. No drafts have been invented.",
    "calendar.gapDrafts": "Scheduled posts and drafts — needs a draft-store endpoint (create / read / delete scheduled posts).",
    "calendar.intro": "Your synced posts on a calendar, from their real publish dates. No demo numbers — anything we cannot measure yet shows as “—”.",
    "calendar.noPostsMonth": "No posts this month.",
    "calendar.postsCount": "{n} posts",
    "calendar.postsThisMonth": "Posts this month",
    "calendar.stateLoadFailed": "Your posts could not be loaded right now.",
    "calendar.stateLoading": "Loading your posts…",
    "calendar.stateNotConnected": "Connect Instagram to see your calendar and grid.",
    "calendar.title": "Content Calendar",
    "calendar.today": "Today",
    "calendar.totalPosts": "Total posts",
    "calendar.updated": "Last updated {date}",
    "gridplanner.empty": "No posts to preview yet — connect Instagram and sync your posts.",
    "gridplanner.gapPublish": "Publishing from the planner — post scheduling needs content_publish, which was removed at your request.",
    "gridplanner.gapSaveOrder": "Saving a planned grid order — needs an endpoint to store the order; reordering here is preview-only.",
    "gridplanner.intro": "How your profile grid looks, in the same 3-column order as Instagram (newest first). Drag tiles to try a different order — this is a preview only.",
    "gridplanner.moveEarlier": "← Earlier",
    "gridplanner.moveLater": "Later →",
    "gridplanner.notYetTitle": "Not yet available",
    "gridplanner.orderReset": "Order reset to newest first.",
    "gridplanner.previewNote": "Preview only — the new order is not saved anywhere and does not change Instagram. There is no endpoint to save a grid order.",
    "gridplanner.reset": "Reset order",
    "gridplanner.showing": "Showing",
    "gridplanner.showingCount": "{n} posts",
    "gridplanner.title": "Visual Grid Planner",
    "gridplanner.typeCarousel": "Album",
    "gridplanner.typeImage": "Photo",
    "gridplanner.typeReel": "Reel",
    "comments.autoReplyIntro": "Replies are made from your templates. A draft is never posted on its own — you approve it first.",
    "comments.autoReplyTitle": "Auto comment reply",
    "comments.capGap": "Gap between replies (seconds)",
    "comments.capHint": "Default 2 per minute, 20 seconds apart. Limits are 1–8 per minute and 10–120 seconds.",
    "comments.capPerMinute": "Max replies per minute",
    "comments.capTitle": "Safety limits",
    "comments.draftApprove": "I approve this reply — post it",
    "comments.draftCharCount": "{n} / 500",
    "comments.draftErrorEmpty": "Reply text is empty.",
    "comments.draftErrorFollow": "Asking for a follow or like is not allowed in a reply.",
    "comments.draftErrorNoEmoji": "This mode needs at least one emoji.",
    "comments.draftErrorTooLong": "Reply must be 500 characters or fewer.",
    "comments.draftErrorUrl": "Links are not allowed in a reply.",
    "comments.draftFailed": "Reply could not be posted — try again.",
    "comments.draftIntro": "A draft is only a draft. It is posted only after you tick approval and press post.",
    "comments.draftNeedsApproval": "Tick approval before posting.",
    "comments.draftNeedsComment": "Choose a comment from the queue first.",
    "comments.draftPost": "Approve & post reply",
    "comments.draftPostDisabledReason": "Posting is disabled until a comment is chosen from the queue, the draft is valid, and you approve it.",
    "comments.draftPreview": "Preview",
    "comments.draftSent": "Reply posted.",
    "comments.draftText": "Draft reply",
    "comments.draftTextPh": "Write or pick a template reply…",
    "comments.draftTitle": "Reply draft — approve before posting",
    "comments.draftValid": "Draft looks fine.",
    "comments.emojiHint": "At most 3 emojis per reply — always the first 3 you pick, never random.",
    "comments.emojiNone": "—",
    "comments.emojiPicked": "Picked: {n} of 3",
    "comments.emojiRecent": "Recently used",
    "comments.emojiTitle": "Emoji reply",
    "comments.intro": "Replies to comments on your own posts — drafts only until you approve them. Nothing is posted without your approval.",
    "comments.lastUpdated": "Last updated: {date}",
    "comments.matchContains": "Then contains — the keyword appears inside the comment.",
    "comments.matchExact": "Exact match first — the keyword equals the whole comment.",
    "comments.matchFallback": "Then the fallback template, if one is set.",
    "comments.matchHint": "Matching is case-insensitive, with spaces trimmed. Lower priority number wins first.",
    "comments.matchTitle": "How a template is chosen",
    "comments.modeEmojiOnly": "Emoji only",
    "comments.modeHint": "Three modes, as in the Space. Emoji-only replies have no text.",
    "comments.modeTextEmoji": "Text + emoji",
    "comments.modeTextOnly": "Text only",
    "comments.modeTitle": "Reply mode",
    "comments.moderationBody": "Hide and unhide only. There is no delete action — comments are never deleted from here.",
    "comments.moderationHide": "Hide",
    "comments.moderationNote": "Hide works on a comment chosen from the queue (POST /api/comments/hide). There is no unhide endpoint yet, so Unhide stays off.",
    "comments.moderationTitle": "Moderation",
    "comments.moderationUnhide": "Unhide",
    "comments.naQueue": "Unanswered comment queue — Not yet available",
    "comments.naReplyRate": "Comment reply rate — Not yet available",
    "comments.naTopEngagers": "Top engagers — Not yet available",
    "comments.needLogin": "Connect Instagram first — replies need a live session.",
    "comments.notAvailable": "Not yet available",
    "comments.queueBody": "The queue lists unanswered comments from GET /api/comments. Until the comment sync has run, it shows “Not yet synced” — no comments are invented.",
    "comments.queueNote": "Comments appear here only after they are synced — nothing is shown from made-up data.",
    "comments.queueCount": "{n} unanswered comments",
    "comments.queueEmpty": "Not yet synced — no comments have been synced yet. The queue appears here once the comment sync has run.",
    "comments.queueHide": "Hide",
    "comments.queueHideFailed": "Could not hide the comment — try again.",
    "comments.queueHidden": "Comment hidden.",
    "comments.queueNotAvailable": "Not yet available — the comment list could not be read.",
    "comments.queueReply": "Reply",
    "comments.replyRate": "Reply rate: {pct}% ({a} of {t} answered)",
    "comments.replyRateEmpty": "Reply rate needs at least one synced comment.",
    "comments.topEngagersEmpty": "Not enough comments yet to rank engagers.",
    "comments.topEngagersTitle": "Top engagers",
    "comments.queueTitle": "Unanswered comment queue",
    "comments.rateLimited": "Safety limit reached — wait before the next reply.",
    "comments.refresh": "Refresh",
    "comments.safetyApproval": "Every reply needs your approval before it is posted.",
    "comments.safetyCap": "Limited per minute, with a gap between replies.",
    "comments.safetyDmOff": "Auto DM is off and is not offered here.",
    "comments.safetyOff": "Auto reply is OFF by default.",
    "comments.safetyPerVideo": "Only on videos you choose — never on the whole account at once.",
    "comments.safetySettings": "Account settings are never changed from here.",
    "comments.safetyTitle": "Safety",
    "comments.scopeAll": "All videos",
    "comments.scopeChosen": "{n} videos chosen",
    "comments.scopeEmpty": "No videos found. Connect Instagram and publish a post first.",
    "comments.scopeHint": "Auto reply works only on the videos you choose here. No video chosen means no auto reply anywhere.",
    "comments.scopeLoading": "Loading your videos…",
    "comments.scopeNotConnected": "Connect Instagram to choose videos.",
    "comments.scopePerVideo": "Only chosen videos",
    "comments.scopeTitle": "Which videos",
    "comments.statusOff": "Auto reply is off",
    "comments.statusOn": "Auto reply is on — only on the videos you choose",
    "comments.templateAdd": "Add template",
    "comments.templateCount": "{n} templates",
    "comments.templateEnabled": "Enabled",
    "comments.templateFallback": "Use as fallback",
    "comments.templateKeyword": "Keyword",
    "comments.templateKeywordPh": "e.g. thank you",
    "comments.templateMatchContains": "Contains",
    "comments.templateMatchExact": "Exact",
    "comments.templateMatchType": "Match type",
    "comments.templateRemove": "Remove template",
    "comments.templateReply": "Reply text",
    "comments.templateReplyPh": "Write the reply — 1 to 500 characters. No links, no asking for follows or likes.",
    "comments.templatesEmpty": "No templates yet. Add your own — nothing is posted from a template until you approve it.",
    "comments.templatesTitle": "Reply templates",
    "comments.title": "Comments",
    "comments.toggleHint": "Off by default. Turn it on only when you say so, and only for the videos you choose below.",
    "comments.toggleLabel": "Auto comment reply",
    "trends.b2n.hookNote": "First line of the caption: a question, a number, or plain text. Median engagement (likes + comments) per group — correlation only, never a guarantee.",
    "trends.b2n.hookNumber": "Has a number",
    "trends.b2n.hookPlain": "Plain text",
    "trends.b2n.hookQuestion": "Question (?)",
    "trends.b2n.hookTitle": "Caption hook check",
    "trends.b2n.noPosts": "No posts to analyse yet.",
    "trends.b2n.notEnough": "Not enough data — at least 2 posts are needed in a group.",
    "trends.b2n.shareLastMonth": "Last month",
    "trends.b2n.shareNote": "Reels’ share of all likes + comments, this month vs last month (IST months, from your 25 most recent posts).",
    "trends.b2n.shareOther": "Other posts",
    "trends.b2n.shareReels": "Reels",
    "trends.b2n.shareThisMonth": "This month",
    "trends.b2n.shareTitle": "Reels share of engagement",
    "trends.comp.title": "Comparison",
    "trends.comp.unavailable": "Public data for @{u} is unavailable right now.",
    "trends.empty": "No suggestions yet.",
    "trends.growth.calculate": "Calculate",
    "trends.growth.forecastNote": "A forecast needs your daily follower history (at least 7 days). It shows a slow / medium / fast range with the date — never a single guaranteed number.",
    "trends.growth.forecastTitle": "Forecast by date",
    "trends.growth.notYet": "Not yet synced — daily snapshot history is needed for a growth rate. No growth rate is guessed here.",
    "trends.comp.add": "Add",
    "trends.comp.addHint": "Add an account to compare with — only accounts you add are shown.",
    "trends.comp.addLabel": "Instagram username",
    "trends.comp.avgComments": "Avg comments/post: {n}",
    "trends.comp.avgLikes": "Avg likes/post: {n}",
    "trends.comp.cadence": "{n} posts/week",
    "trends.comp.cadenceNone": "Cadence needs at least 2 posts over a week.",
    "trends.comp.empty": "No accounts added yet — your own account is shown on the Dashboard.",
    "trends.comp.exists": "That account is already in your watchlist.",
    "trends.comp.followers": "{n} followers",
    "trends.comp.invalid": "Enter a valid Instagram username (letters, numbers, dots, underscores).",
    "trends.comp.postsShown": "{n} recent posts",
    "trends.comp.remove": "Remove",
    "trends.comp.you": "You: {n} followers",
    "trends.growth.forecast30": "In 30 days: {slow}–{fast} followers",
    "trends.growth.invalidTarget": "Enter a target above your current followers.",
    "trends.growth.needDays": "Not yet synced — at least 7 days of snapshot history are needed for a plan.",
    "trends.growth.noGrowth": "No follower growth in the history so far — a plan needs a positive daily rate.",
    "trends.growth.planDate": "around {date}",
    "trends.growth.planDays": "{min}–{max} days to reach {target} (fast–slow range, not a guarantee)",
    "trends.growth.planTitle": "Growth plan calculator",
    "trends.growth.target": "Target followers",
    "trends.growth.title": "Growth plan and forecast",
    "trends.lang.city": "City",
    "trends.lang.estimateNote": "City-to-language is an estimate only, never a certainty.",
    "trends.lang.followers": "Followers",
    "trends.lang.language": "Likely language",
    "trends.lang.notYet": "Not yet available — audience demographics could not be read yet.",
    "trends.lang.title": "Audience language and time",
    "trends.loading": "Loading suggestions…",
    "trends.muse.approve": "I approve posting this reply as written.",
    "trends.muse.commentId": "Comment ID",
    "trends.muse.commentIdHint": "Copy the comment ID from Instagram. Without it, no reply can be sent.",
    "trends.muse.draft": "Reply draft",
    "trends.muse.draftHint": "1–500 characters. No links, and no asking for follows or likes.",
    "trends.muse.failed": "Could not post the reply. Nothing was posted.",
    "trends.muse.invalidDraft": "The draft must be 1–500 characters, with no link and no follow/like request.",
    "trends.muse.needsApproval": "Approval is required — tick the approval box before posting.",
    "trends.muse.needsCommentId": "A comment ID is needed first.",
    "trends.muse.noAutoNote": "This is separate from the dashboard's automatic reply, which stays off unless you turn it on for one chosen video. Automatic replies are never set up in this section.",
    "trends.muse.notYetComments": "Choose a comment from the queue in Comments, or paste a comment ID from Instagram to reply to one comment. No comments are shown here, and none are invented.",
    "trends.muse.send": "Post approved reply",
    "trends.muse.sent": "Reply posted.",
    "trends.muse.subtitle": "Muse drafts a reply, you approve it, and only then is it posted. Nothing here replies automatically.",
    "trends.muse.title": "Ask Muse to reply (on request only)",
    "trends.next.bestVideo": "Your best-performing video so far",
    "trends.next.empty": "No own reels to analyse yet. Publish a reel first — suggestions will appear here.",
    "trends.next.makeNext": "Make next",
    "trends.next.noSong": "No song named in your captions, so no song is suggested here.",
    "trends.next.songLabel": "Song",
    "trends.next.subtitle": "From your own videos: which of your videos is performing best, what type to make next, and which song to use — each with its real link.",
    "trends.next.title": "Your next video",
    "trends.next.typeLabel": "Type",
    "trends.next.whyBest": "Highest likes + comments per post among your recent reels.",
    "trends.next.whyFormat": "Reel is your best format by median engagement rate.",
    "trends.next.whyLabel": "Why",
    "trends.niche.empty": "Not enough posts yet to find a niche (at least 3 posts sharing a theme are needed).",
    "trends.niche.medianEr": "Median engagement rate",
    "trends.niche.posts": "{n} posts",
    "trends.niche.subtitle": "Clusters of your posts by format and hashtag or caption word. A cluster needs at least 3 posts.",
    "trends.niche.title": "Your niche, from your own posts",
    "trends.niche.trendNone": "none",
    "trends.niche.trendSignal": "Trend signal",
    "trends.niche.trendWeak": "weak",
    "trends.niche.vsAccount": "vs account median",
    "trends.gap.title": "Content gaps",
    "trends.gap.subtitle": "Niches that perform above your account median but have only a few of your posts so far.",
    "trends.gap.suggestion": "Try making a video in this style and see how it does.",
    "trends.gap.hypothesis": "Hypothesis — test it and see, not a certainty",
    "trends.gap.empty": "Not enough posts to form a niche yet.",
    "trends.gap.none": "No content gaps found — your best-performing niches already have several posts.",
    "trends.noData": "—",
    "trends.notConnected": "Connect Instagram to see suggestions based on your own posts.",
    "trends.notYetAvailable": "Not yet available",
    "trends.probabilityNote": "Every score is a 0–100 estimate of fit, with its reasons shown. It is not a promise of views or growth.",
    "trends.reason.higherEngagement": "Likes + comments above your average",
    "trends.reason.recent": "Posted within the last 30 days",
    "trends.reason.sameFormat": "Matches your best format (reel)",
    "trends.reason.sharedTag": "Shares a hashtag with your posts",
    "trends.reasonsLabel": "Why this score",
    "trends.recreate.captionDraft": "Caption draft",
    "trends.recreate.captionDraftText": "[your topic] — my take on it.",
    "trends.recreate.empty": "Choose a reference video above to see its recreate plan.",
    "trends.recreate.format": "Format",
    "trends.recreate.formatValue": "REEL, vertical 9:16",
    "trends.recreate.hook": "Hook",
    "trends.recreate.hookText": "Start with the strongest moment — say the result in the first 3 seconds.",
    "trends.recreate.length": "Length",
    "trends.recreate.lengthValue": "15–30 seconds (suggestion only)",
    "trends.recreate.noCopyNote": "No download, re-upload or copy step is included.",
    "trends.recreate.refGone": "Reference no longer available.",
    "trends.recreate.step1": "Open with the hook — the result first.",
    "trends.recreate.step2": "Shoot it in your own style.",
    "trends.recreate.step3": "Use your own audio or voiceover, or licensed audio.",
    "trends.recreate.step4": "Write the caption in your own words.",
    "trends.recreate.step5": "Post it, then check the result here.",
    "trends.recreate.stepsTitle": "5 steps",
    "trends.recreate.subtitle": "Your own version of the reference — never a copy of its caption, never a download.",
    "trends.recreate.title": "Recreate plan",
    "trends.ref.empty": "No reference reels available right now.",
    "trends.ref.filterAll": "All",
    "trends.ref.filterHashtag": "Shared hashtag",
    "trends.ref.likesComments": "{likes} likes · {comments} comments",
    "trends.ref.recreateBtn": "See recreate plan",
    "trends.ref.subtitle": "No reference reels are available right now — no other account is shown here. Only reels with a verified real link are shown — a suggestion without a link is never shown.",
    "trends.ref.title": "Reference videos to learn from",
    "trends.scoreLabel": "Fit score",
    "trends.songs.audioInReel": "Audio in this reel",
    "trends.songs.confidence": "Confidence",
    "trends.songs.confidenceHigh": "high",
    "trends.songs.confidenceLow": "low",
    "trends.songs.confidenceMedium": "medium",
    "trends.songs.empty": "No song suggestions yet.",
    "trends.songs.noAudioNamed": "No audio name was found in any caption, so no song suggestion is shown.",
    "trends.songs.posts": "{n} posts",
    "trends.songs.signalScore": "Signal score",
    "trends.songs.subtitle": "Songs named in your own reel captions, ranked by signal. A song is only shown with the real reel it was heard in.",
    "trends.songs.title": "Song ideas",
    "trends.songs.topTags": "Top hashtags with it",
    "trends.subtitle": "Ideas for your next video, worked out from your own posts. Scores are probability estimates with reasons — never a guarantee.",
    "trends.title": "Signal-based suggestions",
    "trends.updated": "Last updated: {date}",
    "trends.viewReel": "Watch the reel",
    "history.alertFollowerDrop": "Followers dropped",
    "history.alertFollowerDropMsg": "Followers fell by {n} on {date}.",
    "history.alertGoalNear": "Almost at your goal",
    "history.alertGoalNearMsg": "Only {n} left to reach your goal.",
    "history.alertGoalReached": "Goal reached",
    "history.alertGoalReachedMsg": "Your follower goal of {n} has been reached.",
    "history.alertMarkAllRead": "Mark all as read",
    "history.alertMarkRead": "Mark as read",
    "history.alertMilestone": "Milestone crossed",
    "history.alertMilestoneMsg": "{username} crossed {n} followers.",
    "history.alertSpike": "Engagement spike",
    "history.alertSpikeMsg": "Today's top post has {n}× the 30-day average engagement.",
    "history.alertWatchFast": "Fast watchlist growth",
    "history.alertWatchFastMsg": "{username} gained {n} followers in a day.",
    "history.alertWatchGrowth": "Watchlist growth",
    "history.alertWatchGrowthMsg": "{username} gained {n} followers in a day.",
    "history.alertWatchNewPost": "New watchlist post",
    "history.alertWatchNewPostMsg": "{username} published a new post.",
    "history.alertsNone": "No alerts — nothing crossed a threshold.",
    "history.alertsTitle": "Alerts",
    "history.alertsUnread": "{n} unread",
    "history.attribution24": "in 24h",
    "history.attribution48": "in 48h",
    "history.attributionNote": "Uncertain when two posts fall in the same window.",
    "history.attributionTitle": "Post-level follower change",
    "history.avgDaily": "Avg daily change",
    "history.bestDay": "Best day",
    "history.change": "Change",
    "history.changePct": "Change %",
    "history.churnNeed": "At least 4 weeks of snapshots are needed for this.",
    "history.churnNote": "Shows correlation, not causation.",
    "history.churnTitle": "Follower churn by weekday",
    "history.colComments": "Comments",
    "history.colDate": "Date",
    "history.colDelta": "Change",
    "history.colDeltaPct": "Change %",
    "history.colEngagement": "Engagement",
    "history.colFollowers": "Followers",
    "history.colLikes": "Likes",
    "history.colPost": "Post",
    "history.colReach": "Reach",
    "history.colSaves": "Saves",
    "history.colShares": "Shares",
    "history.colViews": "Views",
    "history.colVisits": "Profile visits",
    "history.daysWithData": "Days with data",
    "history.digestBest": "Best post engagement: {n}.",
    "history.digestChange": "Followers changed by {n} ({pct}).",
    "history.digestEmpty": "Not enough snapshots yet for a weekly digest.",
    "history.digestNote": "Template-written summary — not AI analysis.",
    "history.digestTitle": "Weekly digest",
    "history.digestViews": "Views: {n}.",
    "history.emptyHistory": "No snapshot history yet.",
    "history.exportCsv": "Download CSV",
    "history.exportDone": "Report download started.",
    "history.exportNeed": "Export needs at least 2 snapshots in the period.",
    "history.exportNote": "A report has the summary, one row per snapshot day, and one row per post in the period.",
    "history.exportPdf": "Print as PDF",
    "history.exportPeriod": "Period",
    "history.exportTitle": "Export report",
    "history.followersNow": "Followers now",
    "history.freqNeed": "At least 8 weeks of snapshots are needed for this.",
    "history.freqNote": "Shows correlation, not causation.",
    "history.freqTitle": "Posting frequency vs growth",
    "history.goalActive": "Active",
    "history.goalAdd": "Add goal",
    "history.goalDelete": "Delete goal",
    "history.goalFollowers": "Followers",
    "history.goalNeedData": "Progress needs snapshots — not yet synced.",
    "history.goalNone": "No goal set yet.",
    "history.goalPosts": "Posts per month",
    "history.goalPostsPerMonth": "Posts per month",
    "history.goalProgress": "Progress",
    "history.goalReached": "Reached",
    "history.goalRemaining": "Remaining",
    "history.goalTarget": "Target",
    "history.goalType": "Goal type",
    "history.goalViews": "Monthly views",
    "history.goalsTitle": "Goals",
    "history.growthLabel": "Growth range",
    "history.historyTitle": "Snapshot history",
    "history.intro": "History, reports, goals and alerts from your daily snapshots. When data is missing nothing is made up — only “—” or “Not yet available”.",
    "history.loading": "Loading history…",
    "history.monthViews": "Views, last 30 days",
    "history.notAvailable": "Snapshot history could not be read — the history endpoint did not answer. When it does, the same place will show real data; nothing has been estimated.",
    "history.notSynced": "Not yet synced — no snapshots have been saved yet. History will appear here after the daily snapshot runs.",
    "history.postsThisMonth": "Posts this month",
    "history.prevPeriod": "Previous period",
    "history.prevPeriodNone": "The previous period has fewer than 2 snapshots, so no comparison is shown.",
    "history.rangeLabel": "History range",
    "history.reportBestPost": "Best post in period",
    "history.reportChange": "Follower change",
    "history.reportEngagement": "Engagement",
    "history.reportEr": "Engagement rate",
    "history.reportFollowers": "Followers",
    "history.reportMonth": "Month (30 days)",
    "history.reportPosts": "Posts published",
    "history.reportReach": "Reach",
    "history.reportTitle": "Reports",
    "history.reportViews": "Views",
    "history.reportVisits": "Profile visits",
    "history.reportWeek": "Week (7 days)",
    "history.severityCritical": "Critical",
    "history.severityInfo": "Info",
    "history.severitySuccess": "Success",
    "history.severityWarning": "Warning",
    "history.statusError": "Couldn't load history — try again.",
    "history.statusReady": "{n} snapshots · {from} – {to}",
    "history.title": "History & Reports",
    "history.tryAgain": "Try again",
    "history.unfollowsMonth": "Unfollows this month",
    "history.watchlistNotAvailable": "Watchlist alerts are not yet available — there is no endpoint to read a saved watchlist yet. When a watchlist exists, alerts will use the same thresholds.",
    "history.watchlistTitle": "Watchlist alerts",
    "automation.backend.likeEndpoint": "Like endpoint: not yet available (POST /api/comments/like).",
    "automation.backend.local": "Settings are stored only in this browser for now.",
    "automation.backend.queueEndpoint": "Comment queue endpoint: available (GET /api/comments).",
    "automation.backend.replyEndpoint": "Reply endpoint exists: POST /api/comments/reply (approval required).",
    "automation.backend.storageEndpoint": "Server-side storage for these limits: not yet available.",
    "automation.backend.title": "Backend status",
    "automation.dm.desc": "Automatic direct messages are off and cannot be turned on here.",
    "automation.dm.off": "Off — by your instruction",
    "automation.dm.title": "Auto DM",
    "automation.intro": "Auto replies and likes stay off until you turn them on — for chosen videos only, within safe limits. No reply is ever posted without your approval.",
    "automation.like.desc": "Automatically like comments on your chosen videos.",
    "automation.like.notAvailable": "Not yet available — there is no endpoint for liking a comment yet.",
    "automation.like.title": "Comment like",
    "automation.limits.cap": "Max replies per minute",
    "automation.limits.capHint": "Default 2 · allowed 1–8",
    "automation.limits.clamped": "Adjusted to the nearest allowed value.",
    "automation.limits.gap": "Gap between actions",
    "automation.limits.gapHint": "Default 20 seconds · allowed 10–120 seconds",
    "automation.limits.seconds": "seconds",
    "automation.limits.title": "Safe limits",
    "automation.mode.automatic": "Automatic (all videos)",
    "automation.mode.automaticDesc": "Runs on every video. Choose this only if you explicitly want it.",
    "automation.mode.automaticWarn": "Automatic mode runs on all videos — turn it on only when you mean it.",
    "automation.mode.perVideo": "Only chosen videos",
    "automation.mode.perVideoDesc": "Automation runs only on videos you pick, one by one.",
    "automation.mode.title": "Where automation runs",
    "automation.reply.desc": "Draft replies to comments on your own posts. Every reply still needs your approval before it is posted.",
    "automation.reply.queueNote": "Needs the comment queue — not yet available, so no reply is sent yet.",
    "automation.reply.title": "Auto comment reply",
    "automation.reset": "Reset to safe defaults",
    "automation.status.allOff": "All automation is off",
    "automation.status.savedNotRunning": "Preference saved — nothing is running yet",
    "automation.switch.off": "Off",
    "automation.switch.on": "On",
    "automation.throttle.desc": "Drafts sync at most once every 15 minutes (server-side, when available).",
    "automation.throttle.title": "Draft sync throttle",
    "automation.title": "Automation safety",
    "automation.videos.count": "{n} videos selected",
    "automation.videos.empty": "No videos selected yet. Pick videos from the Comments section once the comment queue is available.",
    "automation.videos.title": "Chosen videos",
    "muse.do1": "Explain your numbers in Bengali",
    "muse.do2": "Draft replies to comments — you approve, then it is posted",
    "muse.do3": "Suggest your next video, with a real Reel link to watch or remix",
    "muse.do4": "Draft captions and next-step suggestions",
    "muse.doNote": "Nothing is posted, replied or changed without your approval.",
    "muse.doTitle": "What Muse can do",
    "muse.enableHint": "Default: off. Switch it on only when you want Muse to read your data and draft replies and suggestions for you.",
    "muse.enableLabel": "Allow Muse access",
    "muse.intro": "Let Muse read your Instagram data and help — only when you switch it on. It is off by default, and nothing is posted or changed without your approval.",
    "muse.keyActive": "Active key",
    "muse.keyCopied": "Copied",
    "muse.keyCopy": "Copy key",
    "muse.keyCreate": "Create key",
    "muse.keyCreatedLabel": "Created",
    "muse.keyDismiss": "I’ve saved it — hide key",
    "muse.keyHashLabel": "Key fingerprint (SHA-256)",
    "muse.keyNone": "No key yet",
    "muse.keyOnceTitle": "Your new key — shown only once",
    "muse.keyOnceWarning": "Copy it now into the secure vault. It will not be shown again, and it is never written to chat, logs or files.",
    "muse.keyRevoke": "Revoke key",
    "muse.keyRevokeConfirm": "Tap again to confirm revoke",
    "muse.keyRotate": "Rotate key",
    "muse.keyStatusLabel": "Key",
    "muse.keyTitle": "Muse key",
    "muse.keyVaultNote": "The key reaches Muse only through the secure vault flow — never in chat.",
    "muse.lastChecked": "Last checked: {date}",
    "muse.never1": "See or use your Instagram access token",
    "muse.never2": "See your password, OTP or any secret",
    "muse.never3": "Post, reply or change anything without your approval",
    "muse.never4": "Change any account setting, or send an automatic DM",
    "muse.never5": "Change anything about any other account",
    "muse.neverTitle": "What Muse can never do",
    "muse.notAvailableDetail": "The backend for Muse access (/api/muse/*) is not built yet. Key creation, revoke, rotate and status will work once the backend team ships it. Nothing here is faked.",
    "muse.notLoggedInDetail": "Log in to Instagram first — Muse access is tied to your own connected account.",
    "muse.read1": "Profile, followers, following and post counts",
    "muse.read2": "Views, reach and profile visits",
    "muse.read3": "Your posts, with likes, comments, shares and saves",
    "muse.read4": "Daily snapshots and growth history",
    "muse.read5": "Comments on your own posts, to draft replies",
    "muse.readNote": "Comment reading needs the comment-sync endpoint, which is not built yet.",
    "muse.readTitle": "What Muse can read",
    "muse.status.checking": "Checking…",
    "muse.status.notLoggedIn": "Log in to Instagram first",
    "muse.status.off": "Off",
    "muse.status.on": "On",
    "muse.status.unavailable": "Not yet available",
    "muse.title": "Muse Management",
    "muse.toggleUnavailable": "Muse access can't be switched on yet — the backend (/api/muse/*) is not available.",
    "muse.tryAgain": "Check again",
    "livescan.accountTitle": "Whole account",
    "livescan.backgroundNote": "Background refresh (every 30 minutes) is separate — it keeps data fresh outside live sessions.",
    "livescan.comments": "Comments",
    "livescan.countdown": "{m}:{ss} left",
    "livescan.endManual": "Last scan ended: stopped by you.",
    "livescan.endOffline": "Last scan ended: connection lost (3 failed ticks in a row).",
    "livescan.endRateLimited": "Last scan ended: rate limit from Instagram (15-minute cooldown).",
    "livescan.endTimeout": "Last scan ended: time up (5 minutes).",
    "livescan.endTokenExpired": "Last scan ended: your login expired during the scan.",
    "livescan.followers": "Followers",
    "livescan.following": "Following",
    "livescan.gateAlreadyActive": "A scan is already running — {m}:{ss} left.",
    "livescan.gateCooldown": "Rate limit reached. You can start again in {mm}:{ss}.",
    "livescan.gateHourlyLimit": "You've used this hour's scan. You can start again in {mm}:{ss}.",
    "livescan.gateNotConnected": "Connect Instagram to start a Live Scan.",
    "livescan.gateTokenExpired": "Your Instagram login has expired — please connect again, then start a scan.",
    "livescan.intro": "Watch what's growing live for 5 minutes — per video and for the whole account. One session per hour.",
    "livescan.lastUpdated": "Last updated {time} IST",
    "livescan.likes": "Likes",
    "livescan.neverUpdated": "Last updated —",
    "livescan.posts": "Posts",
    "livescan.profileViews": "Profile views",
    "livescan.reach": "Reach",
    "livescan.rules": "5-minute session · poll every 5 seconds (60 ticks) · 1 session per hour · 15-minute cooldown after a rate limit",
    "livescan.saves": "Saves",
    "livescan.serverNote": "Server-side session limits are not yet available — the Worker has no live-scan endpoint, so the 1-per-hour limit and cooldown are enforced in this browser only.",
    "livescan.shares": "Shares",
    "livescan.sinceStart": "since start",
    "livescan.stale": "Not fresh — from {time} IST",
    "livescan.start": "Start Live Scan",
    "livescan.statusBlocked": "Not available",
    "livescan.statusCooldown": "Cooling down",
    "livescan.statusIdle": "Idle",
    "livescan.statusLive": "Live",
    "livescan.stop": "Stop scan",
    "livescan.tick": "Tick {n} of 60",
    "livescan.title": "Live Scan",
    "livescan.videoComments": "Comments",
    "livescan.videoLikes": "Likes",
    "livescan.videoViews": "Views",
    "livescan.videoReach": "Reach",
    "livescan.videosEmpty": "No videos yet in this session. Videos appear here after the first tick.",
    "livescan.videosNote": "Likes and comments update live. Views and reach come from per-video insights (saved every 30 minutes) — shown when available for a video.",
    "livescan.videosTitle": "Per video",
    "livescan.views": "Views",
    "dash.reports.note": "Reports live in the History section — weekly and monthly summaries, export and goals are all there.",
    "dash.reports.openHistory": "Open History",
  },
  bn: {
    "content.b2n.age0": "০–৭ দিন",
    "content.b2n.age1": "৮–৩০ দিন",
    "content.b2n.age2": "৩১–৯০ দিন",
    "content.b2n.age3": "৯০ দিনের বেশি",
    "content.b2n.ageColAge": "পোস্টের বয়স",
    "content.b2n.ageNote": "পোস্ট কত দিনের পুরনো, সেই অনুযায়ী দিনে ভিউয়ের মিডিয়ান। পুরনো পোস্টের সময় বেশি ছিল — দিনে ভিউ তুলনাটা ন্যায্য রাখে।",
    "content.b2n.ageTitle": "পোস্টের বয়স অনুযায়ী দিনে ভিউ",
    "content.b2n.colGroup": "গ্রুপ",
    "content.b2n.colMedEr": "মিডিয়ান ER",
    "content.b2n.colMedVpd": "মিডিয়ান ভিউ / দিন",
    "content.b2n.colPosts": "পোস্ট",
    "content.b2n.colShare": "ভাগ",
    "content.b2n.depthMedian": "মিডিয়ান কমেন্ট / ১০০ লাইক",
    "content.b2n.depthNote": "প্রতি ১০০ লাইকে কমেন্ট (মিডিয়ান)। লাইক-প্রতি কমেন্ট বেশি মানে মানুষ কথা বলছে, শুধু ট্যাপ করছে না।",
    "content.b2n.depthTitle": "কথোপকথনের গভীরতা",
    "content.b2n.depthTop": "কমেন্ট / ১০০ লাইকে সেরা পোস্ট",
    "content.b2n.emojiNote": "ক্যাপশনে অন্তত ১টি ইমোজি আছে এমন পোস্ট বনাম নেই এমন পোস্টের মিডিয়ান এনগেজমেন্ট রেট।",
    "content.b2n.emojiTitle": "ক্যাপশনে ইমোজি",
    "content.b2n.emojiWith": "ইমোজি-সহ",
    "content.b2n.emojiWithout": "ইমোজি-ছাড়া",
    "content.b2n.mentionsNote": "অন্য অ্যাকাউন্টকে মেনশন করা পোস্ট বনাম কাউকে মেনশন না করা পোস্টের মিডিয়ান এনগেজমেন্ট রেট।",
    "content.b2n.mentionsTitle": "ক্যাপশনে @-মেনশন",
    "content.b2n.mentionsWith": "কাউকে মেনশন করে",
    "content.b2n.mentionsWithout": "কাউকে মেনশন করে না",
    "content.b2n.mixNote": "ফরম্যাট অনুযায়ী আপনার সিংক করা পোস্টের ভাগ। ওভারভিউ ট্যাবের Reach mix-এর সঙ্গে মেলান — যা সবচেয়ে বেশি প্রকাশ করেন, তা-ই সবচেয়ে বেশি রিচ পায় না।",
    "content.b2n.mixTitle": "আপনি কী প্রকাশ করেন",
    "content.b2n.momentumNote": "আপনার ৫টি নতুন পোস্ট বনাম ৫টি পুরনো পোস্টের দিনে ভিউয়ের মিডিয়ান। দিনে ভিউ বয়সের সুবিধা দূর করে।",
    "content.b2n.momentumOlder": "৫টি পুরনো পোস্ট",
    "content.b2n.momentumRecent": "৫টি নতুন পোস্ট",
    "content.b2n.momentumTitle": "গতি — নতুন বনাম পুরনো পোস্ট",
    "content.b2n.momentumVerdict": "নতুন {a} বনাম পুরনো {b} ভিউ / দিন",
    "content.b2n.noInsights": "এখনো পাওয়া যাচ্ছে না — পোস্ট-প্রতি ইনসাইট লাগবে।",
    "content.b2n.noPosts": "এখনো কোনো পোস্ট নেই।",
    "content.b2n.notEnough": "যথেষ্ট ডেটা নেই — একটি গ্রুপে অন্তত ২টি পোস্ট লাগবে।",
    "content.b2n.streakCurrent": "বর্তমান ধারা",
    "content.b2n.streakLongest": "সবচেয়ে লম্বা ধারা",
    "content.b2n.streakNote": "টানা কত সপ্তাহে অন্তত ১টি পোস্ট হয়েছে (IST সপ্তাহ সোমবার শুরু)। এক সপ্তাহ বাদ গেলেই ধারা ভাঙে।",
    "content.b2n.streakTitle": "পোস্টের ধারাবাহিকতা",
    "content.b2n.streakWeeks": "{n} সপ্তাহ",
    "content.b2n.tagsNote": "হ্যাশট্যাগ-সহ বনাম হ্যাশট্যাগ-ছাড়া পোস্টের মিডিয়ান এনগেজমেন্ট রেট। ১–২টি পোস্টের পার্থক্য কিছু প্রমাণ করে না।",
    "content.b2n.tagsTitle": "হ্যাশট্যাগ আছে কি নেই",
    "content.b2n.tagsWith": "হ্যাশট্যাগ-সহ",
    "content.b2n.tagsWithout": "হ্যাশট্যাগ-ছাড়া",
    "dash.b2n.discoveryRate": "প্রতি ফলোয়ারে প্রোফাইল ভিউ (৩০ দিন)",
    "dash.b2n.engaged": "এনগেজড অ্যাকাউন্ট (৩০ দিন)",
    "dash.b2n.engagedNA": "এখনো পাওয়া যাচ্ছে না — Instagram এই অ্যাকাউন্টের জন্য এই মেট্রিক দেয়নি।",
    "dash.b2n.mileDays": "বর্তমান হারে আনুমানিক দিন",
    "dash.b2n.mileNext": "পরের মাইলস্টোন",
    "dash.b2n.mileNote": "শুধু অনুমান, গ্যারান্টি নয় — হার যেকোনো দিন বদলাতে পারে।",
    "dash.b2n.mileRemaining": "আরও ফলোয়ার লাগবে",
    "dash.b2n.notSynced": "এখনো সিংক হয়নি — অন্তত ২টি স্ন্যাপশট লাগবে।",
    "dash.b2n.perDay": "প্রতিদিন",
    "dash.b2n.reachPerFollower": "প্রতি ফলোয়ারে রিচ (৩০ দিন)",
    "dash.b2n.reachTitle": "রিচ ও আবিষ্কার",
    "dash.b2n.totalInteractions": "মোট ইন্টারঅ্যাকশন (৩০ দিন)",
    "dash.b2n.vel30": "গত ৩০ দিন / দিন",
    "dash.b2n.vel7": "গত ৭ দিন / দিন",
    "dash.b2n.velAccel": "আগের ৩০ দিনের তুলনায় পরিবর্তন",
    "dash.b2n.velAll": "সব সময় / দিন",
    "dash.b2n.velocityNote": "স্ন্যাপশট ইতিহাস থেকে প্রতিদিনের ফলোয়ার। হারের জন্য অন্তত ২টি স্ন্যাপশট লাগবে।",
    "dash.b2n.velocityTitle": "বৃদ্ধির গতি",
    "history.b2n.bestDays": "সেরা দিন",
    "history.b2n.bestWorstNote": "স্ন্যাপশট ইতিহাসে একদিনে ফলোয়ার সবচেয়ে বেশি বাড়া/কমা। একদিনের পরিবর্তন পোস্ট, শেয়ার বা শুধুই ওঠানামা হতে পারে।",
    "history.b2n.bestWorstTitle": "ফলোয়ার বাড়া-কমার সেরা ও খারাপ দিন",
    "history.b2n.bioAfter": "পরের ৭ দিন",
    "history.b2n.bioBefore": "আগের ৭ দিন",
    "history.b2n.bioNoChange": "সংরক্ষিত ইতিহাসে কোনো বায়ো বদল পাওয়া যায়নি।",
    "history.b2n.bioNotSaved": "এখনো সিংক হয়নি — স্ন্যাপশটে এখনো কোনো বায়ো সংরক্ষিত হয়নি।",
    "history.b2n.bioNote": "আপনার বায়ো কথন বদলেছে, আর বদলের আগের ৭ দিন বনাম পরের ৭ দিনে ফলোয়ার পরিবর্তন। বায়ো ইতিহাস শুধু সেই স্ন্যাপশট থেকেই আসে যাতে বায়ো আছে।",
    "history.b2n.bioTitle": "বায়ো বদলের হিসাব",
    "history.b2n.coverageLatest": "সবশেষ স্ন্যাপশট",
    "history.b2n.coverageMissing": "বাদ যাওয়া দিন",
    "history.b2n.coverageNote": "আপনার আসলে কতটুকু স্ন্যাপশট ইতিহাস আছে। বাদ যাওয়া দিন মানে সেদিন কোনো স্ন্যাপশট সংরক্ষিত হয়নি।",
    "history.b2n.coverageRange": "পরিসর",
    "history.b2n.coverageSnapshots": "সংরক্ষিত স্ন্যাপশট",
    "history.b2n.coverageTitle": "ইতিহাসের পরিধি",
    "history.b2n.notSynced": "এখনো সিংক হয়নি — এখনো কোনো স্ন্যাপশট সংরক্ষিত হয়নি।",
    "history.b2n.periodCol": "সময়কাল",
    "history.b2n.periodDays": "{n} দিন আগে",
    "history.b2n.periodNote": "স্ন্যাপশট থেকে এখনকার ফলোয়ার বনাম ৩০, ৬০ ও ৯০ দিন আগের। তত পুরনো স্ন্যাপশট থাকলেই একটি উইন্ডো দেখাবে।",
    "history.b2n.periodTitle": "৩০ / ৬০ / ৯০ দিনের বৃদ্ধি",
    "history.b2n.worstDays": "খারাপ দিন",
    "status.notConnected": "সংযুক্ত নয়",
    "status.checking": "যাচাই করা হচ্ছে…",
    "status.connected": "@{username} হিসেবে সংযুক্ত",
    "header.connect": "Instagram সংযুক্ত করুন",
    "header.refresh": "রিফ্রেশ",
    "header.disconnect": "সংযোগ বিচ্ছিন্ন করুন",
    "disconnect.notAvailable": "সংযোগ বিচ্ছিন্ন করা এখনো চালু হয়নি — লগআউট সার্ভিস এখনো লাইভ নয়। আপনার সেশন এখনো কানেক্টেড আছে।",
    "disconnect.failed": "সংযোগ বিচ্ছিন্ন হয়নি — আবার চেষ্টা করুন।",
    "disconnect.stillConnected": "সংযোগ বিচ্ছিন্ন সম্পূর্ণ হয়নি — আপনি এখনো কানেক্টেড আছেন। আবার চেষ্টা করুন।",
    "disconnect.done": "সংযোগ বিচ্ছিন্ন হয়েছে। আপনার সংরক্ষিত সেশন, টোকেন ও স্ন্যাপশট মুছে গেছে।",
    "header.themeToggle": "থিম বদলান",
    "loading.checking": "সংযোগ যাচাই করা হচ্ছে…",
    "loading.profile": "আপনার প্রোফাইল লোড হচ্ছে…",
    "loading.posts": "আপনার পোস্ট লোড হচ্ছে…",
    "loading.slow": "এখনো লোড হচ্ছে — আপনার সংযোগ ধীর। একটু অপেক্ষা করুন…",
    "loading.retrying": "ধীর ছিল — আবার চেষ্টা করা হচ্ছে…",
    "profile.errRefresh": "আপনার প্রোফাইল রিফ্রেশ করা যায়নি — শেষ সংরক্ষিত কপি দেখানো হচ্ছে। সংযোগ দেখে আবার চেষ্টা করুন।",
    "connect.title": "Instagram সংযুক্ত করুন",
    "connect.intro":
      "আপনার Instagram Business বা Creator অ্যাকাউন্ট সংযুক্ত করুন। লগইন Meta-র নিজের স্ক্রিনে হবে — পাসওয়ার্ড এখানে সংরক্ষিত হয় না।",
    "connect.cta": "Instagram সংযুক্ত করুন",
    "connect.after": "সংযোগের পর আপনি এখানে স্বয়ংক্রিয়ভাবে ফিরে আসবেন।",
    "connect.beforeTitle": "সংযোগের আগে জেনে নিন",
    "connect.before1": "শুধু Business বা Creator অ্যাকাউন্ট সংযুক্ত করা যায় — পার্সোনাল অ্যাকাউন্ট নয়।",
    "connect.before2": "এই মুহূর্তে শুধু Tester হিসেবে যুক্ত অ্যাকাউন্টগুলোই লগইন করতে পারে।",
    "connect.before3": "আপনার তথ্য আপনারই থাকে — এখানে শুধু আপনার অ্যাকাউন্টই দেখানো হয়।",
    "connect.whyTitle": "এখনো সবাই কেন সংযুক্ত করতে পারছে না?",
    "connect.whyBody":
      "যেকোনো অ্যাকাউন্ট সংযুক্ত করতে প্রতিটি অনুমতির জন্য Advanced Access দরকার, যার জন্য যাচাইকৃত ব্যবসা প্রয়োজন — আর এই অ্যাপের মালিকের কোনো নিবন্ধিত ব্যবসা নেই।",
    "connect.checkAgain": "আমি সংযুক্ত করেছি — আবার যাচাই করুন",
    "stats.followers": "ফলোয়ার",
    "stats.following": "ফলোয়িং",
    "stats.posts": "পোস্ট",
    "posts.title": "সাম্প্রতিক পোস্ট",
    "posts.empty": "কোনো সাম্প্রতিক পোস্ট পাওয়া যায়নি। আপনি পোস্ট করলে এখানে দেখা যাবে।",
    "posts.count": "{n}টি পোস্ট",
    "posts.countNote": "প্রোফাইলে {profile}টি · {shown}টি পোস্ট লোড হয়েছে",
    "posts.viewOnInstagram": "Instagram-এ দেখুন",
    "posts.collab": "কোলাব",
    "posts.loadMore": "আরও পোস্ট দেখুন",
    "posts.showingRecent": "সাম্প্রতিক {n}টি পোস্ট দেখানো হচ্ছে।",
    "posts.errLoad": "আপনার পোস্ট লোড করা যায়নি — আবার চেষ্টা করুন",
    "posts.errAuth": "আপনার Instagram লগইনটি রিফ্রেশ করা দরকার — আবার সংযুক্ত করুন।",
    "posts.thumbUnavailable": "থাম্বনেইল পাওয়া যায়নি",
    "posts.totals": "{n}টি পোস্টে মোট: {likes}টি লাইক · {comments}টি কমেন্ট",
    "posts.viewsReachNA": "ভিউ / রিচ: এখনো পাওয়া যায়নি",
    "posts.viewsLabel": "ভিউ",
    "posts.reachLabel": "রিচ",
    "profile.lastSync": "সর্বশেষ সিঙ্ক: {date}",
    "common.tryAgain": "আবার চেষ্টা করুন",
    "common.connectAgain": "আবার Instagram সংযুক্ত করুন",
    "error.title": "কিছু ভুল হয়েছে",
    "error.body": "এই মুহূর্তে আপনার Instagram তথ্য লোড করা যায়নি।",
    "error.details": "কারিগরি বিবরণ",
    "error.connectAgain": "আবার Instagram সংযুক্ত করুন",
    "load.errSession": "আপনার সংযোগ যাচাই করা যায়নি। আবার চেষ্টা করুন।",
    "load.errNetwork":
      "আপনি অফলাইনে আছেন বা সংযোগ ব্যর্থ হয়েছে। ইন্টারনেট দেখে আবার চেষ্টা করুন।",
    "load.errLoad":
      "এই মুহূর্তে আপনার Instagram তথ্য লোড করা যায়নি। আপনার লগইন ঠিক আছে — আবার চেষ্টা করুন।",
    "session.reasonUnresolved":
      "আপনার আগের লগইন সম্পূর্ণ হয়নি — আবার লগইন করে সব অনুমতি দিন।",
    "session.reasonNoToken": "আপনার লগইনে Instagram টোকেন সংরক্ষিত হয়নি — আবার লগইন করুন।",
    "footer.tagline": "Next Viral — আপনার Instagram তথ্য, সরাসরি Instagram Graph API থেকে।",
    "footer.privacy": "Privacy",
    "footer.terms": "Terms",
    "footer.dataDeletion": "Data deletion",
    "dash.charts.engagement": "প্রতিদিনের এনগেজমেন্ট — গত ৩০ দিন",
    "dash.charts.engagementLabel": "এনগেজমেন্ট",
    "dash.charts.notEnoughData": "এই গ্রাফ আঁকার মতো যথেষ্ট দৈনিক তথ্য এখনো নেই।",
    "dash.charts.reachLabel": "রিচ (ড্যাশ করা রেখা)",
    "dash.charts.title": "গ্রাফ",
    "dash.charts.viewsLabel": "ভিউ",
    "dash.charts.viewsReach": "ভিউ ও রিচ — গত ৩০ দিন",
    "dash.common.noData": "এখনো কোনো তথ্য নেই",
    "dash.common.notAvailable": "এখনো উপলভ্য নয়",
    "dash.common.notSynced": "এখনো সিঙ্ক হয়নি",
    "dash.common.perDay": "/ দিন",
    "dash.common.reasonHistory": "স্ন্যাপশটের ইতিহাস দরকার — প্রথম দৈনিক স্ন্যাপশটের পর ইতিহাস দেখা যাবে।",
    "dash.common.reasonMediaInsights": "এই পোস্টগুলোর প্রতি-পোস্ট ইনসাইট এখনো নেই — পরের ৩০-মিনিটের সিঙ্কের পর দেখা যাবে।",
    "dash.common.reasonMetric": "Instagram এই অ্যাকাউন্টের জন্য এই মেট্রিকটি দেয়নি।",
    "dash.common.vsPrev": "আগের {n} দিনের তুলনায়",
    "dash.daily.avgReach": "গড় দৈনিক রিচ",
    "dash.daily.avgViews": "গড় দৈনিক ভিউ",
    "dash.daily.bestDay": "সেরা দিন",
    "dash.daily.engagement": "এনগেজমেন্ট (গত ৩০ দিন)",
    "dash.daily.er": "এনগেজমেন্ট রেট",
    "dash.daily.erNote": "ইন্টার‌্যাকশন ÷ রিচ। রিচ না থাকলে ÷ ফলোয়ার।",
    "dash.daily.profileViews": "প্রোফাইল ভিউ (গত ৩০ দিন)",
    "dash.daily.reach": "রিচ (গত ৩০ দিন)",
    "dash.daily.title": "দৈনিক সংখ্যা",
    "dash.daily.views": "ভিউ (গত ৩০ দিন)",
    "dash.demo.followers": "ফলোয়ারদের তথ্য (বয়স/লিঙ্গ/শহর/দেশ)",
    "dash.demo.notAvailableNote": "১০০+ ফলোয়ার দরকার, আর Instagram শুধু শীর্ষ মানগুলোই দেয়।",
    "dash.demo.reached": "রিচ পাওয়া মানুষের তথ্য",
    "dash.demo.title": "দর্শক",
    "trackC.title": "আরও তথ্য",
    "trackC.dashboard.title": "Instagram ড্যাশবোর্ডের সংখ্যা",
    "trackC.demo.engaged": "এনগেজড দর্শকদের তথ্য",
    "trackC.demo.online": "ফলোয়ার অনলাইন (ঘণ্টাভিত্তিক)",
    "trackC.demo.onlinePeak": "সর্বোচ্চ {hour}:০০ — {count} জন অনলাইন",
    "trackC.stories.title": "স্টোরি",
    "trackC.stories.empty": "গত ৪৮ ঘণ্টায় কোনো স্টোরি নেই।",
    "trackC.stories.live": "এখন লাইভ",
    "trackC.stories.captured": "সংরক্ষিত",
    "trackC.stories.expired": "Instagram-এ মেয়াদ শেষ — শেষ সংরক্ষিত স্ন্যাপশট",
    "trackC.stories.views": "ভিউ",
    "trackC.stories.reach": "রিচ",
    "trackC.stories.loadInsights": "স্টোরি ইনসাইট দেখুন",
    "trackC.hashtag.title": "হ্যাশট্যাগ খোঁজা",
    "trackC.hashtag.placeholder": "# ছাড়া হ্যাশট্যাগ",
    "trackC.hashtag.search": "খুঁজুন",
    "trackC.hashtag.budget": "গত ৭ দিনে ব্যবহৃত হ্যাশট্যাগ",
    "trackC.hashtag.noAuthor": "লেখকের নাম দেখানো হয় না — হ্যাশট্যাগের পোস্টে Meta তা দেয় না।",
    "trackC.dm.title": "মেসেজ (শুধু পড়া যায়)",
    "trackC.dm.load": "ইনবক্স দেখুন",
    "trackC.dm.note": "শুধু পড়া যায় — এখান থেকে কখনো মেসেজ পাঠানো হয় না।",
    "trackC.dm.empty": "কোনো কথোপকথন নেই।",
    "trackC.dm.messagesNote": "শুধু সবশেষ ২০টি মেসেজ পড়া যায়।",
    "trackC.dm.back": "ইনবক্সে ফিরুন",
    "trackC.nya.title": "এখনো উপলভ্য নয়",
    "trackC.nya.impressions": "ইমপ্রেশন — এখনো উপলভ্য নয়। Meta ২১ এপ্রিল ২০২৫-এ ইমপ্রেশন তুলে দিয়েছে; বদলে Views।",
    "trackC.nya.website": "ওয়েবসাইট ট্যাপ — এখনো উপলভ্য নয়। Meta website_clicks তুলে দিয়েছে; প্রোফাইল যোগাযোগ-বোতামে ট্যাপ উপরে দেখানো হয়। বায়ো-লিংকে ট্যাপ Instagram দেয় না।",
    "trackC.reels.avgWatch": "গড় দেখা",
    "dash.growth.avgDaily": "গড় দৈনিক পরিবর্তন",
    "dash.growth.bestDay": "সেরা দিন",
    "dash.growth.followersNow": "বর্তমান ফলোয়ার",
    "dash.growth.followersTrend": "সময়ের সঙ্গে ফলোয়ার ট্রেন্ড",
    "dash.growth.reachChange": "রিচের পরিবর্তন (৩০ দিন)",
    "dash.growth.title": "গ্রোথ রেট",
    "dash.growth.viewsChange": "ভিউয়ের পরিবর্তন (৩০ দিন)",
    "dash.lastUpdated": "সর্বশেষ আপডেট: {date}",
    "dash.mix.byFormat": "ফরম্যাট অনুযায়ী পোস্ট (সাম্প্রতিক ২৫টি)",
    "dash.mix.carousel": "ক্যারোজেল",
    "dash.mix.image": "ছবি",
    "dash.mix.postsCount": "{n}টি পোস্ট",
    "dash.mix.reachNotAvailable": "ফরম্যাট অনুযায়ী রিচের জন্য প্রতি পোস্টের রিচ দরকার, যা এখনো নেই — তার বদলে ফরম্যাট অনুযায়ী পোস্টের সংখ্যা দেখানো হচ্ছে।",
    "dash.mix.reel": "রিল",
    "dash.mix.title": "রিচ মিক্স",
    "dash.profile.bestDay": "সেরা দিন",
    "dash.profile.clicks": "প্রোফাইল কনট্যাক্ট-বাটনে ট্যাপ (৩০ দিন)",
    "dash.profile.clicksNote": "শুধু কনট্যাক্ট-বাটনের ট্যাপ — বায়োর লিংকের ক্লিক মাপা যায় না।",
    "dash.profile.conversion": "প্রোফাইল ভিজিট → ফলো",
    "dash.profile.conversionNote": "দিনপ্রতি নতুন ফলোয়ারের সংখ্যা স্ন্যাপশটের ইতিহাস থেকে দরকার, যা এখনো নেই।",
    "dash.profile.title": "প্রোফাইল ভিউ ও ক্লিক",
    "dash.profile.viewsAvg": "গড় প্রোফাইল ভিউ / দিন",
    "dash.profile.viewsTotal": "প্রোফাইল ভিউ (৩০ দিন)",
    "dash.refreshFailed": "রিফ্রেশ ব্যর্থ হয়েছে — আগের লোড করা সংখ্যাগুলোই দেখানো হচ্ছে।",
    "dash.refreshNow": "এখনই রিফ্রেশ করুন",
    "dash.rising.byViewsDay": "প্রতিদিনের ভিউ অনুযায়ী সাজানো",
    "dash.rising.notAvailableNote": "প্রতি পোস্টের ভিউ দরকার, যা Worker এখনো দেয় না।",
    "dash.rising.title": "উঠতি পোস্ট",
    "dash.sessionExpired": "আপনার Instagram সেশন শেষ হয়ে গেছে — আবার সংযুক্ত করুন।",
    "dash.snapshot.notAvailable": "স্ন্যাপশটের ইতিহাস এখনো উপলভ্য নয় — প্রথম দৈনিক স্ন্যাপশট সংরক্ষিত হলে দেখা যাবে।",
    "dash.snapshot.note": "প্রথম স্ন্যাপশট সংরক্ষিত হলে ফলোয়ার ট্রেন্ড, সাপ্তাহিক রিপোর্ট ও অ্যালার্ট এখানে দেখা যাবে।",
    "dash.conversion.noData": "কোনো ডেটা নেই — এই সময়ে কোনো প্রোফাইল ভিজিট নেই।",
    "dash.conversion.notSynced": "এখনো সিঙ্ক হয়নি — স্ন্যাপশট-ইতিহাস দরকার।",
    "dash.conversion.value": "প্রোফাইল ভিজিটের {pct}% ফলো হয়েছে ({visits} ভিজিটে {n} নতুন ফলো)",
    "dash.snapshot.notSynced": "এখনো সিঙ্ক হয়নি — এখনো কোনো স্ন্যাপশট নেই। প্রথম দৈনিক স্ন্যাপশটের পর ইতিহাস শুরু হবে।",
    "dash.snapshot.ready": "শেষ স্ন্যাপশট {date} · {followers} ফলোয়ার",
    "dash.trend.bestDay": "সেরা দিন: {date} ({change})",
    "dash.trend.change": "গত {days} দিনে {change}",
    "dash.trend.notAvailable": "এখনো পাওয়া যাচ্ছে না — স্ন্যাপশট-ইতিহাস পড়া যায়নি।",
    "dash.trend.notSynced": "এখনো সিঙ্ক হয়নি — প্রথম দৈনিক স্ন্যাপশটের পর ফলোয়ার-ইতিহাস শুরু হবে।",
    "dash.weekly.followers": "গত ৭ দিনে ফলোয়ার {change}",
    "dash.snapshot.title": "দৈনিক স্ন্যাপশট",
    "dash.subtitle": "আপনার দৈনিক সংখ্যা, সাপ্তাহিক গ্রোথ ও সেরা পোস্ট — সংযুক্ত অ্যাকাউন্ট থেকে সরাসরি।",
    "dash.tabs.comments": "কমেন্ট",
    "dash.tabs.content": "কনটেন্ট",
    "dash.tabs.history": "ইতিহাস",
    "dash.tabs.notReady": "এই সেকশনটি এখনো উপলভ্য নয়।",
    "dash.tabs.notReadyNote": "এটি নিজের সেকশন বিল্ডার বানাচ্ছে; ইন্টিগ্রেট হলে এখানে দেখা যাবে। বানানো কোনো তথ্য দেখানো হয় না।",
    "dash.tabs.overview": "ওভারভিউ",
    "dash.tabs.reports": "রিপোর্ট",
    "dash.tabs.settings": "সেটিংস",
    "dash.tabs.trends": "ট্রেন্ড",
    "dash.title": "ড্যাশবোর্ড",
    "dash.top.byEr": "এনগেজমেন্ট রেট অনুযায়ী সাজানো",
    "dash.top.byLikesNote": "লাইক + কমেন্ট অনুযায়ী সাজানো — প্রতি পোস্টের রিচ এখনো নেই, তাই প্রতি পোস্টের এনগেজমেন্ট রেট হিসাব করা যাচ্ছে না।",
    "dash.top.comments": "কমেন্ট",
    "dash.top.empty": "এখনো এনগেজমেন্ট তথ্যসহ কোনো পোস্ট নেই।",
    "dash.top.erLabel": "ER",
    "dash.top.fromRecent": "সাম্প্রতিক {n}টি পোস্ট থেকে",
    "dash.top.likes": "লাইক",
    "dash.top.title": "সেরা পোস্ট",
    "dash.top.views": "ভিউ",
    "dash.top.viewsPerDay": "ভিউ/দিন",
    "dash.unfollows.follows": "নতুন ফলো (৩০ দিন)",
    "dash.unfollows.net": "নেট ফলো (৩০ দিন)",
    "dash.unfollows.note": "শুধু সংখ্যা — কে আনফলো করেছে তা কখনো দেখানো হয় না।",
    "dash.unfollows.title": "ফলো ও আনফলো",
    "dash.unfollows.unfollows": "আনফলো (৩০ দিন)",
    "dash.updating": "আপডেট হচ্ছে…",
    "dash.weekly.avgDailyChange": "গড় দৈনিক পরিবর্তন (ভিউ)",
    "dash.weekly.followersNote": "সাপ্তাহিক ফলোয়ার গ্রোথের জন্য স্ন্যাপশটের ইতিহাস দরকার, যা এখনো নেই — শুধু আজকের ফলোয়ার সংখ্যা দেখানো যাচ্ছে।",
    "dash.weekly.reachChange": "রিচের পরিবর্তন",
    "dash.weekly.reachTotal": "রিচ, গত ৭ দিন",
    "dash.weekly.title": "সাপ্তাহিক গ্রোথ",
    "dash.weekly.viewsChange": "ভিউয়ের পরিবর্তন",
    "dash.weekly.viewsTotal": "ভিউ, গত ৭ দিন",
    "content.bestHour": "সেরা ঘণ্টা",
    "content.bestSlots": "সেরা স্লট",
    "content.bestSlotsNone": "—",
    "content.bestTimeBasis": "প্রতি পোস্টের এনগেজমেন্ট (লাইক + কমেন্ট) দিয়ে হিসাব, IST-তে। এটা রিচ-ভিত্তিক ER নয় — প্রতি-পোস্ট রিচ এখনো নেই — তাই শুধু পরামর্শ হিসেবে নিন, নিশ্চয়তা নয়।",
    "content.bestTimeConfidence": "আস্থা",
    "content.bestTimeDays": "কত দিনের ডেটা",
    "content.bestTimeSample": "ব্যবহৃত পোস্ট",
    "content.bestTimeTitle": "পোস্ট করার সেরা সময়",
    "content.bestWeekday": "সেরা সপ্তাহের দিন",
    "content.captionLength.bucket.long": "লম্বা — ১৫০ অক্ষরের বেশি",
    "content.captionLength.bucket.medium": "মাঝারি — ৫০–১৫০ অক্ষর",
    "content.captionLength.bucket.short": "ছোট — ৫০ অক্ষরের কম",
    "content.captionLength.bucketsTitle": "ক্যাপশনের দৈর্ঘ্য অনুযায়ী",
    "content.captionLength.ctaNote": "CTA শুধু কীওয়ার্ড-অনুমানে শনাক্ত করা হয় — “link in bio”, “comment”, “share”, “save”, “follow”, “DM”, “link”-এর মতো শব্দ দিয়ে। এটা অনুমান মাত্র, নিশ্চয়তা নয়।",
    "content.captionLength.ctaTitle": "কল টু অ্যাকশন (CTA)",
    "content.captionLength.ctaWith": "CTA আছে",
    "content.captionLength.ctaWithout": "CTA নেই",
    "content.captionLength.empty": "বিশ্লেষণের মতো কোনো পোস্ট এখনো নেই।",
    "content.captionLength.medianLabel": "মধ্যমা",
    "content.captionLength.metricEng": "ER এখনো নেই, তাই দেখানো মধ্যমা হলো এনগেজমেন্ট (লাইক + কমেন্ট)।",
    "content.captionLength.metricEr": "দেখানো মধ্যমা হলো ER (এনগেজমেন্ট রেট)।",
    "content.captionLength.note": "ক্যাপশনের দৈর্ঘ্য অক্ষরে (হ্যাশট্যাগসহ)। ছোট: ৫০ অক্ষরের কম। মাঝারি: ৫০–১৫০ অক্ষর। লম্বা: ১৫০ অক্ষরের বেশি।",
    "content.captionLength.notEnough": "যথেষ্ট ডেটা নেই",
    "content.captionLength.posts": "{n}টি পোস্ট",
    "content.captionLength.title": "ক্যাপশনের দৈর্ঘ্য ও CTA",
    "content.captionDrafts.copied": "কপি হয়েছে",
    "content.captionDrafts.copy": "কপি করুন",
    "content.captionDrafts.copyFailed": "কপি করা যায়নি — লেখাটি সিলেক্ট করে নিজে কপি করুন।",
    "content.captionDrafts.empty": "এখনো সিঙ্ক হয়নি",
    "content.captionDrafts.fromBest": "আপনার সেরা পোস্ট থেকে",
    "content.captionDrafts.fromTemplate": "আপনার সংরক্ষিত টেমপ্লেট থেকে",
    "content.captionDrafts.fromWords": "আপনার সেরা ক্যাপশন শব্দ থেকে",
    "content.captionDrafts.note": "আপনার নিজের সেরা ক্যাপশন ও সংরক্ষিত টেমপ্লেট থেকে টেমপ্লেট-ভিত্তিক খসড়া। শুধু খসড়া — এখান থেকে কিছুই পোস্ট হয় না।",
    "content.captionDrafts.patternNew": "নতুন পোস্ট: {words}",
    "content.captionDrafts.patternQuestion": "{word} — আপনার কী মনে হয়?",
    "content.captionDrafts.templatesCount": "{n}টি সংরক্ষিত টেমপ্লেট",
    "content.captionDrafts.title": "ক্যাপশন খসড়ার পরামর্শ",
    "content.colAvgComments": "গড় কমেন্ট",
    "content.colAvgEng": "গড় এনগেজমেন্ট",
    "content.colAvgEr": "গড় ER",
    "content.colAvgLikes": "গড় লাইক",
    "content.colAvgViews": "গড় ভিউ",
    "content.colBestPost": "সেরা পোস্ট",
    "content.colDaySlot": "দিন / স্লট",
    "content.colMedianEng": "মধ্যমা এনগেজমেন্ট",
    "content.colPosts": "পোস্ট",
    "content.colRank": "র‍্যাঙ্ক",
    "content.colTotalViews": "মোট ভিউ",
    "content.colType": "ধরন",
    "content.colWeekday": "সপ্তাহের দিন",
    "content.confHigh": "বেশি",
    "content.confLow": "কম",
    "content.confMedium": "মাঝারি",
    "content.engLabel": "এনগেজমেন্ট {n}",
    "content.erUnavailable": "ER —",
    "content.filterAll": "সব",
    "content.filterCarousels": "ক্যারোজেল",
    "content.filterImages": "ছবি",
    "content.filterPosts": "পোস্ট",
    "content.filterReels": "রিল",
    "content.gapPerPostInsights": "প্রতি-পোস্ট রিচ, ভিউ, সেভ ও শেয়ার — এর জন্য প্রতি-পোস্ট ইনসাইট এন্ডপয়েন্ট লাগবে।",
    "content.gapReachPrediction": "পরের পোস্টের রিচের পূর্বাভাস — এর জন্য প্রতি-পোস্ট রিচের ইতিহাস লাগবে।",
    "content.gapSavedShared": "সবচেয়ে বেশি সেভ ও শেয়ার করা পোস্টের র‍্যাঙ্কিং — এর জন্য প্রতি-পোস্ট সেভ ও শেয়ার লাগবে।",
    "content.gapStoryInsights": "স্টোরি অ্যানালিটিক্স ও নেভিগেশন — এর জন্য স্টোরি-ইনসাইট এন্ডপয়েন্ট লাগবে; স্টোরি ২৪ ঘণ্টা পর মুছে যায়।",
    "content.gapWatchTime": "রিল দেখার সময় (গড় / মোট) — এর জন্য রিল ওয়াচ-টাইম মেট্রিক গ্রহণযোগ্য হতে হবে।",
    "content.hashtagEmpty": "আপনার ক্যাপশনে এখনো কোনো হ্যাশট্যাগ নেই।",
    "content.hashtagNote": "শুধু আপনার নিজের ক্যাপশন থেকে নেওয়া। এখানে Instagram-ব্যাপী হ্যাশট্যাগ সার্চ নেই, তাই নিজের পোস্টের বাইরের কোনো হ্যাশট্যাগ মাপা হয় না — শুধু অতীতের গড়, রিচের প্রতিশ্রুতি নয়।",
    "content.hashtagQuota": "হ্যাশট্যাগ-সার্চ কোটা",
    "content.hashtagQuotaUsed": "৩০টির মধ্যে ০টি ব্যবহৃত (চলমান ৭ দিন)",
    "content.hashtagTitle": "হ্যাশট্যাগ",
    "content.heatmapNote": "প্রতিটি ঘরে সেই সপ্তাহের দিন × ৩-ঘণ্টার IST স্লটে পোস্ট করা পোস্টগুলোর মধ্যমা এনগেজমেন্ট (লাইক + কমেন্ট) দেখায়। খালি ঘর মানে ওই স্লটে কোনো পোস্ট নেই — কখনো ০ নয়।",
    "content.intro": "আপনার নিজের ডেটা থেকে সাজানো পোস্ট। কোনো ডেমো সংখ্যা নয় — যা এখনো মাপা যায় না, তা “—” দেখাবে।",
    "content.nicheEmpty": "নিশ তৈরি হওয়ার মতো যথেষ্ট পোস্ট এখনো নেই।",
    "content.nicheNote": "কোনো থিম ৩ বা তার বেশি পোস্টে থাকলেই সেটি নিজের নিশ হয়। মধ্যমা এনগেজমেন্ট অনুযায়ী সাজানো; শীর্ষ ৬টি দেখানো হয়। ট্রেন্ড-সিগন্যাল এখানে সবসময় “none” — কোনো হ্যাশট্যাগ সার্চ লগ হয় না।",
    "content.nicheTitle": "নিশ ক্লাস্টার",
    "content.notYetTitle": "এখনো নেই",
    "content.postsInNiche": "{n}টি পোস্ট",
    "content.prePublish.benchmark": "বেঞ্চমার্ক আপনার প্রকাশিত {n}টি পোস্ট থেকে নেওয়া।",
    "content.prePublish.captionLabel": "ক্যাপশনের দৈর্ঘ্য (অক্ষর)",
    "content.prePublish.ctaLabel": "কল টু অ্যাকশন আছে",
    "content.prePublish.formatCarousel": "ক্যারোজেল",
    "content.prePublish.formatLabel": "ফরম্যাট",
    "content.prePublish.formatPhoto": "ছবি",
    "content.prePublish.formatReel": "রিল",
    "content.prePublish.hashtagsLabel": "হ্যাশট্যাগ (০–৩০)",
    "content.prePublish.itemCaption": "ক্যাপশনের দৈর্ঘ্য",
    "content.prePublish.itemCta": "কল টু অ্যাকশন",
    "content.prePublish.itemFormat": "ফরম্যাট",
    "content.prePublish.itemHashtags": "হ্যাশট্যাগ",
    "content.prePublish.itemSlot": "সময় স্লট (IST)",
    "content.prePublish.note": "পরের পোস্টের পরিকল্পনা বাছুন। প্রতিটি আইটেম আপনার নিজের প্রকাশিত পোস্ট থেকে স্কোর করা হয় — শুধু চেকলিস্ট-ভিত্তিক ইঙ্গিত, প্রতিশ্রুতি নয়।",
    "content.prePublish.notEnough": "এখনো যথেষ্ট ইতিহাস নেই — এই যাচাইয়ে স্কোর দিতে এনগেজমেন্টসহ অন্তত ৫টি পোস্ট লাগবে।",
    "content.prePublish.probabilityLabel": "সম্ভাবনা, গ্যারান্টি নয়",
    "content.prePublish.reasonAbove": "আপনার সামগ্রিক মধ্যমার উপরে",
    "content.prePublish.reasonBelow": "আপনার সামগ্রিক মধ্যমার নিচে",
    "content.prePublish.reasonCtaFlat": "আপনার ইতিহাসে কল টু অ্যাকশন তেমন পার্থক্য করে না",
    "content.prePublish.reasonCtaNo": "কোনো কল টু অ্যাকশন বাছা হয়নি",
    "content.prePublish.reasonCtaYes": "কল টু অ্যাকশন থাকা পোস্ট আপনার ইতিহাসে ভালো করে",
    "content.prePublish.reasonDetailBest": "মধ্যমা এনগেজমেন্ট {n} · সেরা {m}",
    "content.prePublish.reasonDetailCta": "মধ্যমা এনগেজমেন্ট {n} · কল টু অ্যাকশন ছাড়া {m}",
    "content.prePublish.reasonDetailOverall": "মধ্যমা এনগেজমেন্ট {n} · সামগ্রিক মধ্যমা {m}",
    "content.prePublish.reasonHigh": "আপনার সেরার কাছাকাছি",
    "content.prePublish.reasonLow": "আপনার সেরার চেয়ে অনেক নিচে",
    "content.prePublish.reasonMid": "আপনার সেরার প্রায় অর্ধেক",
    "content.prePublish.reasonNear": "আপনার সামগ্রিক মধ্যমার কাছাকাছি",
    "content.prePublish.reasonThin": "মাপার মতো যথেষ্ট পোস্ট নেই — মাঝামাঝি স্কোর দেওয়া হয়েছে",
    "content.prePublish.reasonTop": "আপনার ইতিহাসে সেরা",
    "content.prePublish.reasonWeak": "আপনার সামগ্রিক মধ্যমার চেয়ে অনেক নিচে",
    "content.prePublish.score": "স্কোর {n} / ৮৯",
    "content.prePublish.slotLabel": "সময় স্লট (IST)",
    "content.prePublish.title": "প্রকাশের আগের ভাইরালিটি যাচাই",
    "content.reelsVsPostsNote": "গড় ভিউ দিয়ে তুলনা হয়। গড়ের পার্থক্য ৫%-এর কম হলে ফল “সমান”।",
    "content.reelsVsPostsTitle": "রিল বনাম পোস্ট",
    "content.sampleDays": "{n} দিন",
    "content.samplePosts": "{n}টি পোস্ট",
    "content.scoreLabel": "স্কোর {n}",
    "content.slotLabel": "{start}–{end}",
    "content.sortBy": "সাজান",
    "content.sortComments": "কমেন্ট",
    "content.sortEngagement": "এনগেজমেন্ট",
    "content.sortEr": "এনগেজমেন্ট রেট",
    "content.sortLikes": "লাইক",
    "content.sortViews": "ভিউ",
    "content.stateLoadFailed": "আপনার পোস্ট এখন লোড করা যায়নি।",
    "content.stateLoading": "আপনার পোস্ট লোড হচ্ছে…",
    "content.stateNotConnected": "কনটেন্ট দেখতে Instagram কানেক্ট করুন।",
    "content.stateNotEnoughPosts": "এখনো যথেষ্ট ইতিহাস নেই — অন্তত ১০টি পোস্ট করুন, তারপর এটা দেখা যাবে।",
    "content.storyExpired": "স্টোরির মেয়াদ শেষ — ২৪ ঘণ্টা পর আর মেট্রিক দেখানো হয় না।",
    "content.storyTitle": "স্টোরি",
    "content.storyUnavailable": "এখন কোনো স্টোরি ইনসাইট নেই — স্টোরি মাত্র ২৪ ঘণ্টা সংরক্ষিত হয়, তাই মেয়াদোত্তীর্ণ স্টোরির কোনো মেট্রিক দেখানো হয় না।",
    "content.tagCount.best": "পরামর্শকৃত গ্রুপ: {bucket}টি হ্যাশট্যাগ — মধ্যমা ER {er}। এটা পরামর্শ, গ্যারান্টি নয়।",
    "content.tagCount.bestNone": "পরামর্শ দেওয়ার মতো যথেষ্ট পোস্ট কোনো গ্রুপেই এখনো নেই।",
    "content.tagCount.bucket0": "০",
    "content.tagCount.bucket1": "১–৩",
    "content.tagCount.bucket2": "৪–৬",
    "content.tagCount.bucket3": "৭–১০",
    "content.tagCount.bucket4": "১১+",
    "content.tagCount.colBucket": "হ্যাশট্যাগ",
    "content.tagCount.colMedEr": "মধ্যমা ER",
    "content.tagCount.colMedReach": "মধ্যমা রিচ",
    "content.tagCount.colPosts": "পোস্ট",
    "content.tagCount.empty": "এখনো কোনো পোস্ট নেই।",
    "content.tagCount.note": "আপনার পোস্টগুলো ক্যাপশনে কয়টি হ্যাশট্যাগ আছে সেই অনুযায়ী সাজানো। প্রতি গ্রুপের মধ্যমা রিচ ও মধ্যমা ER আসে আপনার নিজের প্রতি-পোস্ট ইনসাইট থেকে — শুধু অতীত পারফরম্যান্স, প্রতিশ্রুতি নয়।",
    "content.tagCount.thin": "যথেষ্ট ডেটা নেই",
    "content.tagCount.title": "হ্যাশট্যাগ-সংখ্যা অপটিমাইজার",
    "content.tagCount.unavailable": "এখনো নেই — প্রতি-পোস্ট ইনসাইট লাগবে",
    "content.title": "কনটেন্ট",
    "content.topEmpty": "কোনো পোস্ট পাওয়া যায়নি।",
    "content.topNote": "এনগেজমেন্ট (লাইক + কমেন্ট) অনুযায়ী সাজানো। ভিউ, রিচ ও ER-এর জন্য প্রতি-পোস্ট ইনসাইট লাগে, যা এখনো নেই।",
    "content.topTitle": "সেরা কনটেন্ট",
    "content.trendNone": "ট্রেন্ড: নেই",
    "content.tryAgain": "আবার চেষ্টা করুন",
    "content.updated": "Last updated {date}",
    "content.verdictEqual": "সমান — গড় ভিউয়ের পার্থক্য ৫%-এর কম।",
    "content.verdictInsufficient": "যথেষ্ট ডেটা নেই — গড় ভিউ এখনো নেই।",
    "content.verdictPostsHigher": "গড় ভিউয়ে পোস্ট এগিয়ে।",
    "content.verdictReelsHigher": "গড় ভিউয়ে রিল এগিয়ে।",
    "content.viralityNote": "স্কোর ০–১০০, শুধু অতীত পারফরম্যান্সের বর্ণনা — ভবিষ্যতে ভাইরাল হওয়ার প্রতিশ্রুতি নয়। এর জন্য প্রতি-পোস্ট রিচ ও ভিউ লাগে; না থাকলে স্কোর “—” থাকবে।",
    "content.viralityTitle": "ভাইরালিটি স্কোর",
    "content.viralityUnavailable": "এখনো নেই — এই স্কোরের জন্য প্রতি-পোস্ট ইনসাইট লাগবে।",
    "content.wordsEmpty": "র‍্যাঙ্ক করার মতো ক্যাপশনের শব্দ এখনো নেই।",
    "content.wordsNote": "আপনার নিজের ক্যাপশনের শব্দ, গড় এনগেজমেন্ট অনুযায়ী সাজানো। ছোট শব্দ, সংখ্যা ও সাধারণ স্টপওয়ার্ড বাদ দেওয়া হয়েছে।",
    "content.wordsTitle": "ক্যাপশনের শব্দ",
    "content.consistency.colBar": "সপ্তাহে পোস্ট",
    "content.consistency.colWeek": "সপ্তাহ শুরু",
    "content.consistency.notSynced": "এখনো সিঙ্ক হয়নি",
    "content.consistency.note": "গত ৮ সপ্তাহে প্রতি সপ্তাহে কয়টি পোস্ট, IST-তে (সপ্তাহ শুরু সোমবার)। স্কোর = অন্তত ১টি পোস্ট আছে এমন সপ্তাহ ÷ দেখানো সপ্তাহ × ১০০।",
    "content.consistency.score": "ধারাবাহিকতা স্কোর",
    "content.consistency.title": "পোস্টের ধারাবাহিকতা",
    "content.consistency.weeksOfData": "{n} সপ্তাহের ডেটা",
    "content.worstSlot": "সবচেয়ে দুর্বল স্লট",
    "content.bestFormat.carousel": "ক্যারোজেল",
    "content.bestFormat.colBestSlot": "সেরা স্লট (IST)",
    "content.bestFormat.colFormat": "ফরম্যাট",
    "content.bestFormat.colMedian": "মধ্যমা",
    "content.bestFormat.colPosts": "স্লটে পোস্ট",
    "content.bestFormat.metricEng": "মধ্যমা এনগেজমেন্ট {n}",
    "content.bestFormat.metricVpd": "মধ্যমা ভিউ/দিন {n}",
    "content.bestFormat.note": "প্রতিটি ফরম্যাট আলাদাভাবে মাপা হয়, ৩-ঘণ্টার IST স্লটে। ভিউ থাকলে স্কোর মধ্যমা ভিউ/দিন (বয়স-স্বাভাবিক); না থাকলে একই বয়স-ব্যান্ডের মধ্যে মধ্যমা এনগেজমেন্ট (লাইক + কমেন্ট) — তাই পুরোনো পোস্ট শুধু পুরোনো বলে এগিয়ে যায় না। প্রতি ফরম্যাটে অন্তত ২টি পোস্ট লাগবে। শুধু পরামর্শ — নিশ্চয়তা নয়।",
    "content.bestFormat.notEnough": "যথেষ্ট ডেটা নেই — এই ফরম্যাটে অন্পত ২টি পোস্ট লাগবে।",
    "content.bestFormat.photos": "ছবি",
    "content.bestFormat.reels": "রিল",
    "content.bestFormat.title": "ফরম্যাট অনুযায়ী সেরা সময়",
    "content.ratiosComments": "কমেন্ট / রিচ",
    "content.ratiosLikes": "লাইক / রিচ",
    "content.ratiosMedian": "মধ্যমা",
    "content.ratiosNote": "প্রতিটি অনুপাত হলো সেই সংখ্যা ভাগ রিচ, শতাংশে দেখানো। প্রতিটি অনুপাতের হর রিচ।",
    "content.ratiosSample": "{n}টি পোস্ট",
    "content.ratiosSaves": "সেভ / রিচ",
    "content.ratiosShares": "শেয়ার / রিচ",
    "content.ratiosTitle": "লাইক / কমেন্ট / শেয়ার / সেভ অনুপাত",
    "content.ratiosTopComments": "কমেন্ট / রিচে সেরা পোস্ট",
    "content.ratiosTopEmpty": "এই অনুপাতের জন্য রিচ-সহ কোনো পোস্ট এখনো নেই।",
    "content.ratiosTopLikes": "লাইক / রিচে সেরা পোস্ট",
    "content.ratiosTopSaves": "সেভ / রিচে সেরা পোস্ট",
    "content.ratiosTopShares": "শেয়ার / রিচে সেরা পোস্ট",
    "content.ratiosUnavailable": "এখনো নেই — এই অনুপাতগুলোর জন্য প্রতি-পোস্ট ইনসাইট লাগবে।",
    "calendar.busiestDay": "সবচেয়ে ব্যস্ত দিন",
    "calendar.calNote": "তারিখ IST-তে। যেদিন কোনো পোস্ট নেই, সেদিন খালি থাকে — কখনো ০ নয়। শুধু প্রথম ১০০টি সিঙ্ক করা পোস্ট দেখানো হয় (/api/media-র সীমা)।",
    "calendar.dayEmpty": "এই দিনে কোনো পোস্ট নেই।",
    "calendar.dayFri": "শুক্র",
    "calendar.dayMon": "সোম",
    "calendar.daySat": "শনি",
    "calendar.daySun": "রবি",
    "calendar.dayThu": "বৃহ",
    "calendar.dayTitle": "{date}-এর পোস্ট",
    "calendar.dayTue": "মঙ্গল",
    "calendar.dayWed": "বুধ",
    "calendar.draftsTitle": "নির্ধারিত ও খসড়া",
    "calendar.draftsUnavailable": "এখনো নেই — নির্ধারিত পোস্ট ও খসড়া সংরক্ষণ বা পড়ার কোনো এন্ডপয়েন্ট এখনো নেই, তাই এখানে কিছু দেখানো হয় না। কোনো খসড়া বানানো হয়নি।",
    "calendar.gapDrafts": "নির্ধারিত পোস্ট ও খসড়া — এর জন্য ড্রাফট-স্টোর এন্ডপয়েন্ট লাগবে (নির্ধারিত পোস্ট তৈরি / পড়া / মোছা)।",
    "calendar.intro": "আপনার সিঙ্ক করা পোস্ট ক্যালেন্ডারে, তাদের আসল প্রকাশের তারিখ অনুযায়ী। কোনো ডেমো সংখ্যা নয় — যা এখনো মাপা যায় না, তা “—” দেখাবে।",
    "calendar.noPostsMonth": "এই মাসে কোনো পোস্ট নেই।",
    "calendar.postsCount": "{n}টি পোস্ট",
    "calendar.postsThisMonth": "এই মাসে পোস্ট",
    "calendar.stateLoadFailed": "আপনার পোস্ট এখন লোড করা যায়নি।",
    "calendar.stateLoading": "আপনার পোস্ট লোড হচ্ছে…",
    "calendar.stateNotConnected": "ক্যালেন্ডার ও গ্রিড দেখতে Instagram কানেক্ট করুন।",
    "calendar.title": "কনটেন্ট ক্যালেন্ডার",
    "calendar.today": "আজ",
    "calendar.totalPosts": "মোট পোস্ট",
    "calendar.updated": "Last updated {date}",
    "gridplanner.empty": "প্রিভিউ করার মতো এখনো কোনো পোস্ট নেই — Instagram কানেক্ট করে পোস্ট সিঙ্ক করুন।",
    "gridplanner.gapPublish": "প্ল্যানার থেকে প্রকাশ — পোস্ট নির্ধারণে content_publish লাগে, যা আপনার অনুরোধে সরানো হয়েছে।",
    "gridplanner.gapSaveOrder": "পরিকল্পিত গ্রিডের ক্রম সংরক্ষণ — এর জন্য ক্রম সংরক্ষণের এন্ডপয়েন্ট লাগবে; এখানে সাজানো শুধু প্রিভিউ।",
    "gridplanner.intro": "আপনার প্রোফাইল গ্রিড কেমন দেখায়, Instagram-এর মতো ৩-কলামে (নতুন প্রথমে)। অন্য ক্রম চেষ্টা করতে টাইল টেনে সাজান — এটা শুধু প্রিভিউ।",
    "gridplanner.moveEarlier": "← আগে",
    "gridplanner.moveLater": "পরে →",
    "gridplanner.notYetTitle": "এখনো নেই",
    "gridplanner.orderReset": "ক্রম আবার নতুন-প্রথমে ফেরানো হয়েছে।",
    "gridplanner.previewNote": "শুধু প্রিভিউ — নতুন ক্রম কোথাও সংরক্ষিত হয় না এবং Instagram বদলায় না। গ্রিডের ক্রম সংরক্ষণের কোনো এন্ডপয়েন্ট নেই।",
    "gridplanner.reset": "ক্রম ফেরান",
    "gridplanner.showing": "দেখাচ্ছে",
    "gridplanner.showingCount": "{n}টি পোস্ট",
    "gridplanner.title": "ভিজ্যুয়াল গ্রিড প্ল্যানার",
    "gridplanner.typeCarousel": "অ্যালবাম",
    "gridplanner.typeImage": "ছবি",
    "gridplanner.typeReel": "রিল",
    "comments.autoReplyIntro": "উত্তর আসে আপনার টেমপ্লেট থেকে। খসড়া নিজে থেকে কখনো পোস্ট হয় না — আগে আপনি অনুমোদন দেবেন।",
    "comments.autoReplyTitle": "অটো কমেন্ট রিপ্লাই",
    "comments.capGap": "দুই রিপ্লাইয়ের মাঝে গ্যাপ (সেকেন্ড)",
    "comments.capHint": "ডিফল্ট প্রতি মিনিটে ২টি, ২০ সেকেন্ড গ্যাপ। সীমা প্রতি মিনিটে ১–৮টি, গ্যাপ ১০–১২০ সেকেন্ড।",
    "comments.capPerMinute": "প্রতি মিনিটে সর্বোচ্চ রিপ্লাই",
    "comments.capTitle": "সুরক্ষা সীমা",
    "comments.draftApprove": "এই উত্তরে আমি অনুমোদন দিচ্ছি — পোস্ট করুন",
    "comments.draftCharCount": "{n} / ৫০০",
    "comments.draftErrorEmpty": "উত্তরের পাঠ্য খালি।",
    "comments.draftErrorFollow": "উত্তরে ফলো বা লাইক চাওয়া যাবে না।",
    "comments.draftErrorNoEmoji": "এই মোডে অন্তত একটি ইমোজি লাগবে।",
    "comments.draftErrorTooLong": "উত্তর ৫০০ অক্ষরের বেশি হবে না।",
    "comments.draftErrorUrl": "উত্তরে লিংক দেওয়া যাবে না।",
    "comments.draftFailed": "রিপ্লাই পোস্ট করা যায়নি — আবার চেষ্টা করুন।",
    "comments.draftIntro": "খসড়া শুধু খসড়াই। অনুমোদনে টিক দিয়ে পোস্ট চাপলেই তবে পোস্ট হবে।",
    "comments.draftNeedsApproval": "পোস্টের আগে অনুমোদনে টিক দিন।",
    "comments.draftNeedsComment": "আগে সারি থেকে একটি কমেন্ট বাছুন।",
    "comments.draftPost": "অনুমোদন দিয়ে রিপ্লাই পোস্ট করুন",
    "comments.draftPostDisabledReason": "সারি থেকে কমেন্ট না বাছলে, খসড়া ঠিক না হলে, আর আপনি অনুমোদন না দিলে পোস্ট বন্ধ থাকবে।",
    "comments.draftPreview": "প্রিভিউ",
    "comments.draftSent": "রিপ্লাই পোস্ট হয়েছে।",
    "comments.draftText": "খসড়া উত্তর",
    "comments.draftTextPh": "টেমপ্লেটের উত্তর লিখুন বা বাছুন…",
    "comments.draftTitle": "রিপ্লাই খসড়া — পোস্টের আগে অনুমোদন",
    "comments.draftValid": "খসড়া ঠিক আছে।",
    "comments.emojiHint": "প্রতি উত্তরে সর্বোচ্চ ৩টি ইমোজি — সবসময় আপনার বাছা প্রথম ৩টি, কখনো এলোমেলো নয়।",
    "comments.emojiNone": "—",
    "comments.emojiPicked": "বাছা হয়েছে: ৩টির মধ্যে {n}টি",
    "comments.emojiRecent": "সম্প্রতি ব্যবহৃত",
    "comments.emojiTitle": "ইমোজি রিপ্লাই",
    "comments.intro": "নিজের পোস্টের কমেন্টের উত্তর — অনুমোদন না দিলে শুধু খসড়াই থাকবে। আপনার অনুমোদন ছাড়া কিছুই পোস্ট হবে না।",
    "comments.lastUpdated": "শেষ আপডেট: {date}",
    "comments.matchContains": "তারপর contains — কীওয়ার্ড কমেন্টের ভিতরে আছে।",
    "comments.matchExact": "আগে exact ম্যাচ — কীওয়ার্ড পুরো কমেন্টের সমান।",
    "comments.matchFallback": "তারপর fallback টেমপ্লেট, যদি সেট করা থাকে।",
    "comments.matchHint": "মিল ছোট হাতের অক্ষরে ধরা হয়, দুপাশের ফাঁকা বাদ দিয়ে। ছোট priority নম্বর আগে জেতে।",
    "comments.matchTitle": "টেমপ্লেট কীভাবে বাছা হয়",
    "comments.modeEmojiOnly": "শুধু ইমোজি",
    "comments.modeHint": "তিনটি মোড, স্পেসের মতোই। শুধু-ইমোজি উত্তরে কোনো পাঠ্য থাকে না।",
    "comments.modeTextEmoji": "পাঠ্য + ইমোজি",
    "comments.modeTextOnly": "শুধু পাঠ্য",
    "comments.modeTitle": "রিপ্লাই মোড",
    "comments.moderationBody": "শুধু hide আর unhide। এখানে delete করার কোনো ব্যবস্থা নেই — কমেন্ট এখান থেকে কখনো মোছা হয় না।",
    "comments.moderationHide": "Hide",
    "comments.moderationNote": "কিউ থেকে বাছা কমেন্টে Hide কাজ করে (POST /api/comments/hide)। Unhide-এর কোনো এন্ডপয়েন্ট এখনো নেই, তাই Unhide বন্ধই থাকে।",
    "comments.moderationTitle": "মডারেশন",
    "comments.moderationUnhide": "Unhide",
    "comments.naQueue": "জবাব না দেওয়া কমেন্টের সারি — এখনো পাওয়া যাচ্ছে না",
    "comments.naReplyRate": "কমেন্ট রিপ্লাই রেট — এখনো পাওয়া যাচ্ছে না",
    "comments.naTopEngagers": "টপ এনগেজার — এখনো পাওয়া যাচ্ছে না",
    "comments.needLogin": "আগে Instagram কানেক্ট করুন — রিপ্লাই দিতে লাইভ সেশন লাগে।",
    "comments.notAvailable": "এখনো পাওয়া যাচ্ছে না",
    "comments.queueBody": "সারিটি GET /api/comments থেকে জবাব-না-দেওয়া কমেন্ট দেখায়। কমেন্ট সিঙ্ক না চলা পর্যন্ত “এখনো সিঙ্ক হয়নি” দেখাবে — কোনো কমেন্ট বানানো হয় না।",
    "comments.queueNote": "কমেন্ট সিঙ্ক হওয়ার পরই এখানে দেখা যায় — বানানো ডেটা থেকে কিছুই দেখানো হয় না।",
    "comments.queueCount": "{n}টি জবাব-না-দেওয়া কমেন্ট",
    "comments.queueEmpty": "এখনো সিঙ্ক হয়নি — এখনো কোনো কমেন্ট সিঙ্ক হয়নি। কমেন্ট সিঙ্ক চললে সারি এখানে দেখা যাবে।",
    "comments.queueHide": "লুকান",
    "comments.queueHideFailed": "কমেন্ট লুকানো যায়নি — আবার চেষ্টা করুন।",
    "comments.queueHidden": "কমেন্ট লুকানো হয়েছে।",
    "comments.queueNotAvailable": "এখনো পাওয়া যাচ্ছে না — কমেন্টের তালিকা পড়া যায়নি।",
    "comments.queueReply": "জবাব দিন",
    "comments.replyRate": "রিপ্লাই রেট: {pct}% ({t}টির মধ্যে {a}টির জবাব দেওয়া হয়েছে)",
    "comments.replyRateEmpty": "রিপ্লাই রেটের জন্য অন্তত একটি সিঙ্ক করা কমেন্ট দরকার।",
    "comments.topEngagersEmpty": "এনগেজারদের র‍্যাঙ্ক করতে এখনো যথেষ্ট কমেন্ট নেই।",
    "comments.topEngagersTitle": "সেরা এনগেজার",
    "comments.queueTitle": "জবাব না দেওয়া কমেন্টের সারি",
    "comments.rateLimited": "সুরক্ষা সীমা পূর্ণ — পরের রিপ্লাইয়ের আগে অপেক্ষা করুন।",
    "comments.refresh": "রিফ্রেশ",
    "comments.safetyApproval": "পোস্টের আগে প্রতিটি উত্তরে আপনার অনুমোদন লাগবে।",
    "comments.safetyCap": "প্রতি মিনিটে সীমা আছে, দুই রিপ্লাইয়ের মাঝে গ্যাপ আছে।",
    "comments.safetyDmOff": "অটো DM বন্ধ আছে, এখানে তা দেওয়াই হয় না।",
    "comments.safetyOff": "অটো রিপ্লাই ডিফল্টে OFF থাকে।",
    "comments.safetyPerVideo": "শুধু আপনার বাছা ভিডিওতে — পুরো অ্যাকাউন্টে একসঙ্গে নয়।",
    "comments.safetySettings": "এখান থেকে অ্যাকাউন্টের সেটিংস কখনো বদলানো হয় না।",
    "comments.safetyTitle": "সুরক্ষা",
    "comments.scopeAll": "সব ভিডিও",
    "comments.scopeChosen": "{n}টি ভিডিও বাছা হয়েছে",
    "comments.scopeEmpty": "কোনো ভিডিও পাওয়া যায়নি। আগে Instagram কানেক্ট করে একটি পোস্ট করুন।",
    "comments.scopeHint": "অটো রিপ্লাই শুধু এখানে বাছা ভিডিওতেই চলবে। কোনো ভিডিও না বাছলে কোথাও অটো রিপ্লাই চলবে না।",
    "comments.scopeLoading": "আপনার ভিডিও লোড হচ্ছে…",
    "comments.scopeNotConnected": "ভিডিও বাছতে Instagram কানেক্ট করুন।",
    "comments.scopePerVideo": "শুধু বাছা ভিডিও",
    "comments.scopeTitle": "কোন ভিডিওতে",
    "comments.statusOff": "অটো রিপ্লাই বন্ধ আছে",
    "comments.statusOn": "অটো রিপ্লাই চালু — শুধু আপনার বাছা ভিডিওতে",
    "comments.templateAdd": "টেমপ্লেট যোগ করুন",
    "comments.templateCount": "{n}টি টেমপ্লেট",
    "comments.templateEnabled": "চালু",
    "comments.templateFallback": "Fallback হিসেবে ব্যবহার",
    "comments.templateKeyword": "কীওয়ার্ড",
    "comments.templateKeywordPh": "যেমন: ধন্যবাদ",
    "comments.templateMatchContains": "Contains",
    "comments.templateMatchExact": "Exact",
    "comments.templateMatchType": "ম্যাচের ধরন",
    "comments.templateRemove": "টেমপ্লেট সরান",
    "comments.templateReply": "উত্তরের পাঠ্য",
    "comments.templateReplyPh": "উত্তর লিখুন — ১ থেকে ৫০০ অক্ষর। লিংক নয়, ফলো/লাইক চাওয়া নয়।",
    "comments.templatesEmpty": "এখনো কোনো টেমপ্লেট নেই। নিজেরটা যোগ করুন — অনুমোদন না দিলে টেমপ্লেট থেকে কিছুই পোস্ট হবে না।",
    "comments.templatesTitle": "রিপ্লাই টেমপ্লেট",
    "comments.title": "কমেন্ট",
    "comments.toggleHint": "ডিফল্টে বন্ধ। শুধু আপনি বললেই চালু করবেন, আর শুধু নিচে বাছা ভিডিওতেই চলবে।",
    "comments.toggleLabel": "অটো কমেন্ট রিপ্লাই",
    "trends.b2n.hookNote": "ক্যাপশনের প্রথম লাইন: প্রশ্ন, সংখ্যা, না সাধারণ লেখা। প্রতি গ্রুপে মিডিয়ান এনগেজমেন্ট (লাইক + কমেন্ট) — শুধু সম্পর্ক, গ্যারান্টি নয়।",
    "trends.b2n.hookNumber": "সংখ্যা আছে",
    "trends.b2n.hookPlain": "সাধারণ লেখা",
    "trends.b2n.hookQuestion": "প্রশ্ন (?)",
    "trends.b2n.hookTitle": "ক্যাপশনের শুরুর লাইন",
    "trends.b2n.noPosts": "বিশ্লেষণের মতো এখনো কোনো পোস্ট নেই।",
    "trends.b2n.notEnough": "যথেষ্ট ডেটা নেই — একটি গ্রুপে অন্তত ২টি পোস্ট লাগবে।",
    "trends.b2n.shareLastMonth": "গত মাস",
    "trends.b2n.shareNote": "এই মাস বনাম গত মাসে সব লাইক + কমেন্টের মধ্যে রিলের ভাগ (IST মাস, আপনার ২৫টি সাম্প্রতিক পোস্ট থেকে)।",
    "trends.b2n.shareOther": "অন্য পোস্ট",
    "trends.b2n.shareReels": "রিল",
    "trends.b2n.shareThisMonth": "এই মাস",
    "trends.b2n.shareTitle": "এনগেজমেন্টে রিলের ভাগ",
    "trends.comp.title": "তুলনা",
    "trends.comp.unavailable": "@{u}-এর পাবলিক তথ্য এখন দেখা যাচ্ছে না।",
    "trends.empty": "এখনো কোনো পরামর্শ নেই।",
    "trends.growth.calculate": "হিসাব করুন",
    "trends.growth.forecastNote": "পূর্বাভাসের জন্য আপনার দৈনিক ফলোয়ার-ইতিহাস দরকার (অন্তত ৭ দিন)। ধীর / মাঝারি / দ্রুত — এই রেঞ্জ তারিখসহ দেখানো হবে, একটি নিশ্চিত সংখ্যা নয়।",
    "trends.growth.forecastTitle": "তারিখ-ভিত্তিক পূর্বাভাস",
    "trends.growth.notYet": "এখনো সিঙ্ক হয়নি — গ্রোথ হারের জন্য দৈনিক স্ন্যাপশটের ইতিহাস দরকার। এখানে কোনো গ্রোথ হার অনুমান করা হয় না।",
    "trends.comp.add": "যোগ করুন",
    "trends.comp.addHint": "তুলনা করতে একটি অ্যাকাউন্ট যোগ করুন — শুধু আপনার যোগ করা অ্যাকাউন্টই দেখানো হবে।",
    "trends.comp.addLabel": "Instagram ইউজারনেম",
    "trends.comp.avgComments": "পোস্ট-প্রতি গড় কমেন্ট: {n}",
    "trends.comp.avgLikes": "পোস্ট-প্রতি গড় লাইক: {n}",
    "trends.comp.cadence": "সপ্তাহে {n}টি পোস্ট",
    "trends.comp.cadenceNone": "ক্যাডেন্সের জন্য অন্তত এক সপ্তাহে ২টি পোস্ট দরকার।",
    "trends.comp.empty": "এখনো কোনো অ্যাকাউন্ট যোগ করা হয়নি — আপনার নিজের অ্যাকাউন্ট ড্যাশবোর্ডে দেখানো হয়।",
    "trends.comp.exists": "ওই অ্যাকাউন্টটি ইতিমধ্যে আপনার ওয়াচলিস্টে আছে।",
    "trends.comp.followers": "{n} ফলোয়ার",
    "trends.comp.invalid": "সঠিক Instagram ইউজারনেম লিখুন (অক্ষর, সংখ্যা, ডট, আন্ডারস্কোর)।",
    "trends.comp.postsShown": "সাম্প্রতিক {n}টি পোস্ট",
    "trends.comp.remove": "সরান",
    "trends.comp.you": "আপনি: {n} ফলোয়ার",
    "trends.growth.forecast30": "৩০ দিনে: {slow}–{fast} ফলোয়ার",
    "trends.growth.invalidTarget": "বর্তমান ফলোয়ারের চেয়ে বেশি লক্ষ্য লিখুন।",
    "trends.growth.needDays": "এখনো সিঙ্ক হয়নি — পরিকল্পনার জন্য অন্তত ৭ দিনের স্ন্যাপশট-ইতিহাস দরকার।",
    "trends.growth.noGrowth": "এখনো পর্যন্ত ইতিহাসে ফলোয়ার বাড়েনি — পরিকল্পনার জন্য ধনাত্মক দৈনিক হার দরকার।",
    "trends.growth.planDate": "আনুমানিক {date}",
    "trends.growth.planDays": "{target}-এ পৌঁছাতে {min}–{max} দিন (দ্রুত–ধীর রেঞ্জ, নিশ্চয়তা নয়)",
    "trends.growth.planTitle": "গ্রোথ পরিকল্পনা ক্যালকুলেটর",
    "trends.growth.target": "লক্ষ্য ফলোয়ার",
    "trends.growth.title": "গ্রোথ পরিকল্পনা ও পূর্বাভাস",
    "trends.lang.city": "শহর",
    "trends.lang.estimateNote": "শহর থেকে ভাষা অনুমান মাত্র, নিশ্চয়তা নয়।",
    "trends.lang.followers": "ফলোয়ার",
    "trends.lang.language": "সম্ভাব্য ভাষা",
    "trends.lang.notYet": "এখনো উপলভ্য নয় — দর্শকের ডেমোগ্রাফিক্স এখনো পড়া যায়নি।",
    "trends.lang.title": "দর্শকের ভাষা ও সময়",
    "trends.loading": "পরামর্শ লোড হচ্ছে…",
    "trends.muse.approve": "এই রিপ্লাইটি যেমন লেখা আছে, তেমন পোস্ট করার অনুমোদন দিচ্ছি।",
    "trends.muse.commentId": "কমেন্ট ID",
    "trends.muse.commentIdHint": "কমেন্ট ID Instagram থেকে কপি করুন। এটি ছাড়া কোনো রিপ্লাই পাঠানো যাবে না।",
    "trends.muse.draft": "রিপ্লাইয়ের খসড়া",
    "trends.muse.draftHint": "১–৫০০ অক্ষর। লিংক নয়, ফলো বা লাইক চাওয়া নয়।",
    "trends.muse.failed": "রিপ্লাই পোস্ট করা যায়নি। কিছুই পোস্ট হয়নি।",
    "trends.muse.invalidDraft": "খসড়া ১–৫০০ অক্ষরের হতে হবে, লিংক বা ফলো/লাইক চাওয়া চলবে না।",
    "trends.muse.needsApproval": "অনুমোদন দরকার — পোস্ট করার আগে অনুমোদনের বাক্সে টিক দিন।",
    "trends.muse.needsCommentId": "আগে একটি কমেন্ট ID দরকার।",
    "trends.muse.noAutoNote": "এটি ড্যাশবোর্ডের স্বয়ংক্রিয় রিপ্লাই থেকে আলাদা — সেটি বন্ধই থাকে, যতক্ষণ না আপনি একটি বাছা ভিডিওর জন্য চালু করেন। স্বয়ংক্রিয় রিপ্লাই এই সেকশনে বসানো হয় না।",
    "trends.muse.notYetComments": "Comments-এর কিউ থেকে একটি কমেন্ট বাছুন, বা Instagram থেকে কমেন্টের ID এখানে বসিয়ে একটি কমেন্টে রিপ্লাই দিন। এখানে কোনো কমেন্ট দেখানো হয় না, আর বানানো হয় না।",
    "trends.muse.send": "অনুমোদিত রিপ্লাই পোস্ট করুন",
    "trends.muse.sent": "রিপ্লাই পোস্ট হয়েছে।",
    "trends.muse.subtitle": "Muse খসড়া করবে, আপনি অনুমোদন দিলে তবেই পোস্ট হবে। এখানে কিছুই স্বয়ংক্রিয়ভাবে রিপ্লাই দেয় না।",
    "trends.muse.title": "Muse-কে রিপ্লাই দিতে বলুন (শুধু আপনার কথায়)",
    "trends.next.bestVideo": "এখন পর্যন্ত আপনার সেরা ভিডিও",
    "trends.next.empty": "বিশ্লেষণের মতো নিজের কোনো রিল এখনো নেই। আগে একটি রিল পোস্ট করুন — পরামর্শ এখানে দেখা যাবে।",
    "trends.next.makeNext": "পরেরটি বানান",
    "trends.next.noSong": "আপনার ক্যাপশনে কোনো গানের নাম নেই, তাই এখানে গানের পরামর্শ দেওয়া হচ্ছে না।",
    "trends.next.songLabel": "গান",
    "trends.next.subtitle": "আপনার নিজের ভিডিও থেকে: কোন ভিডিও সবচেয়ে ভালো চলছে, পরেরটি কিরকম টাইপের বানালে ভালো, কোন গান — প্রতিটির সঙ্গে আসল লিংক।",
    "trends.next.title": "আপনার পরের ভিডিও",
    "trends.next.typeLabel": "ধরন",
    "trends.next.whyBest": "সাম্প্রতিক রিলগুলোর মধ্যে লাইক + কমেন্ট সবচেয়ে বেশি।",
    "trends.next.whyFormat": "মধ্যমা এনগেজমেন্ট রেটে রিল আপনার সেরা ফরম্যাট।",
    "trends.next.whyLabel": "কেন",
    "trends.niche.empty": "নিশ খুঁজতে এখনো যথেষ্ট পোস্ট নেই (একই থিমে অন্তত ৩টি পোস্ট লাগে)।",
    "trends.niche.medianEr": "মধ্যমা এনগেজমেন্ট রেট",
    "trends.niche.posts": "{n}টি পোস্ট",
    "trends.niche.subtitle": "ফরম্যাট ও হ্যাশট্যাগ বা ক্যাপশন-শব্দ অনুযায়ী আপনার পোস্টের গুচ্ছ। একটি গুচ্ছে অন্তত ৩টি পোস্ট লাগে।",
    "trends.niche.title": "আপনার নিজের পোস্ট থেকে নিশ",
    "trends.niche.trendNone": "নেই",
    "trends.niche.trendSignal": "ট্রেন্ড সংকেত",
    "trends.niche.trendWeak": "দুর্বল",
    "trends.niche.vsAccount": "অ্যাকাউন্টের মধ্যমার তুলনায়",
    "trends.gap.title": "কনটেন্ট গ্যাপ",
    "trends.gap.subtitle": "যেসব নিশ আপনার অ্যাকাউন্টের মধ্যমার চেয়ে ভালো চলছে, অথচ সেখানে আপনার পোস্ট এখনো অল্প।",
    "trends.gap.suggestion": "এই ধরনের ভিডিও বানিয়ে দেখতে পারো।",
    "trends.gap.hypothesis": "Hypothesis — পরীক্ষা করে দেখো, নিশ্চয়তা নয়",
    "trends.gap.empty": "এখনো নিশ তৈরি হওয়ার মতো যথেষ্ট পোস্ট নেই।",
    "trends.gap.none": "কোনো কনটেন্ট গ্যাপ পাওয়া যায়নি — আপনার ভালো চলা নিশগুলোতে ইতিমধ্যেই বেশ কয়েকটি পোস্ট আছে।",
    "trends.noData": "—",
    "trends.notConnected": "আপনার নিজের পোস্টের ভিত্তিতে পরামর্শ দেখতে Instagram সংযুক্ত করুন।",
    "trends.notYetAvailable": "এখনো উপলভ্য নয়",
    "trends.probabilityNote": "প্রতিটি স্কোর ০–১০০-এর মধ্যে ফিটের হিসাব, কারণসহ দেখানো হয়। এটি ভিউ বা গ্রোথের প্রতিশ্রুতি নয়।",
    "trends.reason.higherEngagement": "লাইক + কমেন্ট আপনার গড়ের চেয়ে বেশি",
    "trends.reason.recent": "গত ৩০ দিনের ভিতরে পোস্ট করা",
    "trends.reason.sameFormat": "আপনার সেরা ফরম্যাটের (রিল) সঙ্গে মিলেছে",
    "trends.reason.sharedTag": "আপনার পোস্টের সঙ্গে হ্যাশট্যাগ মিলেছে",
    "trends.reasonsLabel": "এই স্কোরের কারণ",
    "trends.recreate.captionDraft": "ক্যাপশনের খসড়া",
    "trends.recreate.captionDraftText": "[your topic] — my take on it.",
    "trends.recreate.empty": "রিক্রিয়েট পরিকল্পনা দেখতে উপরে একটি রেফারেন্স ভিডিও বেছে নিন।",
    "trends.recreate.format": "ফরম্যাট",
    "trends.recreate.formatValue": "REEL, ভার্টিকাল ৯:১৬",
    "trends.recreate.hook": "হুক",
    "trends.recreate.hookText": "সবচেয়ে শক্ত মুহূর্ত দিয়ে শুরু করুন — প্রথম ৩ সেকেন্ডে ফলাফল বলুন।",
    "trends.recreate.length": "দৈর্ঘ্য",
    "trends.recreate.lengthValue": "১৫–৩০ সেকেন্ড (শুধু পরামর্শ)",
    "trends.recreate.noCopyNote": "এতে ডাউনলোড, আবার আপলোড বা কপির কোনো ধাপ নেই।",
    "trends.recreate.refGone": "রেফারেন্সটি আর পাওয়া যাচ্ছে না।",
    "trends.recreate.step1": "হুক দিয়ে শুরু করুন — ফলাফল আগে।",
    "trends.recreate.step2": "আপনার নিজের স্টাইলে শুট করুন।",
    "trends.recreate.step3": "নিজের অডিও বা ভয়েসওভার, অথবা লাইসেন্স-করা অডিও ব্যবহার করুন।",
    "trends.recreate.step4": "ক্যাপশন নিজের ভাষায় লিখুন।",
    "trends.recreate.step5": "পোস্ট করুন, তারপর এখানে ফল দেখুন।",
    "trends.recreate.stepsTitle": "৫টি ধাপ",
    "trends.recreate.subtitle": "রেফারেন্সের আপনার নিজের সংস্করণ — ক্যাপশন কপি নয়, ডাউনলোড নয়।",
    "trends.recreate.title": "রিক্রিয়েট পরিকল্পনা",
    "trends.ref.empty": "এই মুহূর্তে কোনো রেফারেন্স রিল পাওয়া যাচ্ছে না।",
    "trends.ref.filterAll": "সব",
    "trends.ref.filterHashtag": "মিলে যাওয়া হ্যাশট্যাগ",
    "trends.ref.likesComments": "{likes} লাইক · {comments} কমেন্ট",
    "trends.ref.recreateBtn": "রিক্রিয়েট পরিকল্পনা দেখুন",
    "trends.ref.subtitle": "এখন কোনো রেফারেন্স রিল পাওয়া যাচ্ছে না — এখানে অন্য কোনো অ্যাকাউন্ট দেখানো হয় না। শুধু যাচাই করা আসল লিংকসহ রিল দেখানো হয় — লিংক ছাড়া কোনো পরামর্শ দেখানো হয় না।",
    "trends.ref.title": "শেখার মতো রেফারেন্স ভিডিও",
    "trends.scoreLabel": "ফিট স্কোর",
    "trends.songs.audioInReel": "এই রিলের অডিও",
    "trends.songs.confidence": "আস্থা",
    "trends.songs.confidenceHigh": "বেশি",
    "trends.songs.confidenceLow": "কম",
    "trends.songs.confidenceMedium": "মাঝারি",
    "trends.songs.empty": "এখনো গানের পরামর্শ নেই।",
    "trends.songs.noAudioNamed": "কোনো ক্যাপশনে অডিওর নাম পাওয়া যায়নি, তাই গানের পরামর্শ দেখানো হচ্ছে না।",
    "trends.songs.posts": "{n}টি পোস্ট",
    "trends.songs.signalScore": "সংকেত স্কোর",
    "trends.songs.subtitle": "আপনার নিজের রিলের ক্যাপশনে যে গানের নাম আছে, সংকেত অনুযায়ী সাজানো। গান শুধু সেই আসল রিলের লিংকসহ দেখানো হয়, যেখানে সেটি শোনা গেছে।",
    "trends.songs.title": "গানের ধারণা",
    "trends.songs.topTags": "এর সঙ্গে শীর্ষ হ্যাশট্যাগ",
    "trends.subtitle": "আপনার পরের ভিডিওর ধারণা — আপনার নিজের পোস্ট থেকে হিসাব করা। স্কোর সম্ভাবনার হিসাব, কারণসহ — নিশ্চয়তা নয়।",
    "trends.title": "সংকেত-ভিত্তিক পরামর্শ",
    "trends.updated": "সর্বশেষ আপডেট: {date}",
    "trends.viewReel": "রিলটি দেখুন",
    "history.alertFollowerDrop": "ফলোয়ার কমেছে",
    "history.alertFollowerDropMsg": "{date}-এ ফলোয়ার {n} কমেছে।",
    "history.alertGoalNear": "লক্ষ্যের কাছাকাছি",
    "history.alertGoalNearMsg": "লক্ষ্যে পৌঁছাতে আর মাত্র {n} বাকি।",
    "history.alertGoalReached": "লক্ষ্য পূরণ হয়েছে",
    "history.alertGoalReachedMsg": "আপনার ফলোয়ার লক্ষ্য {n} পূরণ হয়েছে।",
    "history.alertMarkAllRead": "সব পড়া হয়েছে চিহ্নিত করুন",
    "history.alertMarkRead": "পড়া হয়েছে",
    "history.alertMilestone": "মাইলস্টোন পার হয়েছে",
    "history.alertMilestoneMsg": "{username} {n} ফলোয়ার পার করেছে।",
    "history.alertSpike": "এনগেজমেন্ট বেড়েছে",
    "history.alertSpikeMsg": "আজকের সেরা পোস্টের এনগেজমেন্ট ৩০ দিনের গড়ের {n} গুণ।",
    "history.alertWatchFast": "ওয়াচলিস্টে দ্রুত বৃদ্ধি",
    "history.alertWatchFastMsg": "{username}-এর ফলোয়ার একদিনে {n} বেড়েছে।",
    "history.alertWatchGrowth": "ওয়াচলিস্টে বৃদ্ধি",
    "history.alertWatchGrowthMsg": "{username}-এর ফলোয়ার একদিনে {n} বেড়েছে।",
    "history.alertWatchNewPost": "ওয়াচলিস্টে নতুন পোস্ট",
    "history.alertWatchNewPostMsg": "{username} একটি নতুন পোস্ট করেছে।",
    "history.alertsNone": "কোনো সতর্কতা নেই — কোনো সীমা পার হয়নি।",
    "history.alertsTitle": "সতর্কতা",
    "history.alertsUnread": "{n}টি অপঠিত",
    "history.attribution24": "২৪ ঘণ্টায়",
    "history.attribution48": "৪৮ ঘণ্টায়",
    "history.attributionNote": "একই সময়ে দুটি পোস্ট থাকলে ফল অনিশ্চিত।",
    "history.attributionTitle": "পোস্ট-ভিত্তিক ফলোয়ার পরিবর্তন",
    "history.avgDaily": "দৈনিক গড় পরিবর্তন",
    "history.bestDay": "সেরা দিন",
    "history.change": "পরিবর্তন",
    "history.changePct": "পরিবর্তন %",
    "history.churnNeed": "এই হিসাবের জন্য অন্তত ৪ সপ্তাহের স্ন্যাপশট লাগবে।",
    "history.churnNote": "সম্পর্ক দেখায়, কারণ নয়।",
    "history.churnTitle": "সপ্তাহের দিন অনুযায়ী ফলোয়ার ওঠানামা",
    "history.colComments": "কমেন্ট",
    "history.colDate": "তারিখ",
    "history.colDelta": "পরিবর্তন",
    "history.colDeltaPct": "পরিবর্তন %",
    "history.colEngagement": "এনগেজমেন্ট",
    "history.colFollowers": "ফলোয়ার",
    "history.colLikes": "লাইক",
    "history.colPost": "পোস্ট",
    "history.colReach": "রিচ",
    "history.colSaves": "সেভ",
    "history.colShares": "শেয়ার",
    "history.colViews": "ভিউ",
    "history.colVisits": "প্রোফাইল ভিজিট",
    "history.daysWithData": "ডেটা-থাকা দিন",
    "history.digestBest": "সেরা পোস্টের এনগেজমেন্ট: {n}।",
    "history.digestChange": "ফলোয়ার পরিবর্তন {n} ({pct})।",
    "history.digestEmpty": "সাপ্তাহিক সারাংশের জন্য এখনো যথেষ্ট স্ন্যাপশট নেই।",
    "history.digestNote": "টেমপ্লেট থেকে লেখা সারাংশ — AI বিশ্লেষণ নয়।",
    "history.digestTitle": "সাপ্তাহিক সারাংশ",
    "history.digestViews": "ভিউ: {n}।",
    "history.emptyHistory": "এখনো কোনো স্ন্যাপশট ইতিহাস নেই।",
    "history.exportCsv": "CSV ডাউনলোড",
    "history.exportDone": "রিপোর্ট ডাউনলোড শুরু হয়েছে।",
    "history.exportNeed": "এক্সপোর্টের জন্য পিরিয়ডে অন্তত ২টি স্ন্যাপশট লাগবে।",
    "history.exportNote": "রিপোর্টে সারাংশ, প্রতিটি দিনের স্ন্যাপশট আর পিরিয়ডের প্রতিটি পোস্ট থাকে।",
    "history.exportPdf": "PDF হিসেবে ছাপুন",
    "history.exportPeriod": "পিরিয়ড",
    "history.exportTitle": "রিপোর্ট এক্সপোর্ট",
    "history.followersNow": "এখন ফলোয়ার",
    "history.freqNeed": "এই হিসাবের জন্য অন্তত ৮ সপ্তাহের স্ন্যাপশট লাগবে।",
    "history.freqNote": "সম্পর্ক দেখায়, কারণ নয়।",
    "history.freqTitle": "পোস্টের সংখ্যা বনাম বৃদ্ধি",
    "history.goalActive": "চলছে",
    "history.goalAdd": "লক্ষ্য যোগ করুন",
    "history.goalDelete": "লক্ষ্য মুছুন",
    "history.goalFollowers": "ফলোয়ার",
    "history.goalNeedData": "অগ্রগতি দেখতে স্ন্যাপশট লাগবে — এখনো সিঙ্ক হয়নি।",
    "history.goalNone": "এখনো কোনো লক্ষ্য সেট করা হয়নি।",
    "history.goalPosts": "মাসে পোস্ট",
    "history.goalPostsPerMonth": "মাসে পোস্ট",
    "history.goalProgress": "অগ্রগতি",
    "history.goalReached": "পূরণ হয়েছে",
    "history.goalRemaining": "বাকি",
    "history.goalTarget": "লক্ষ্য",
    "history.goalType": "লক্ষ্যের ধরন",
    "history.goalViews": "মাসিক ভিউ",
    "history.goalsTitle": "লক্ষ্য",
    "history.growthLabel": "বৃদ্ধির রেঞ্জ",
    "history.historyTitle": "স্ন্যাপশট ইতিহাস",
    "history.intro": "আপনার দৈনিক স্ন্যাপশট থেকে ইতিহাস, রিপোর্ট, লক্ষ্য আর সতর্কতা। ডেটা না থাকলে কিছুই বানানো হয় না — শুধু “—” বা “এখনো পাওয়া যাচ্ছে না” দেখায়।",
    "history.loading": "ইতিহাস লোড হচ্ছে…",
    "history.monthViews": "গত ৩০ দিনের ভিউ",
    "history.notAvailable": "স্ন্যাপশট ইতিহাস পড়া যায়নি — ইতিহাসের এন্ডপয়েন্ট (GET /api/snapshots) এখনো সাড়া দেয়নি। সাড়া দিলে একই জায়গায় আসল ডেটা দেখাবে; কিছুই অনুমান করা হয়নি।",
    "history.notSynced": "এখনো সিঙ্ক হয়নি — কোনো স্ন্যাপশট সংরক্ষিত হয়নি। দৈনিক স্ন্যাপশট চলার পর এখানে ইতিহাস আসবে।",
    "history.postsThisMonth": "এই মাসে পোস্ট",
    "history.prevPeriod": "আগের পিরিয়ড",
    "history.prevPeriodNone": "আগের পিরিয়ডে অন্তত ২টি স্ন্যাপশট নেই, তাই তুলনা দেখানো যাচ্ছে না।",
    "history.rangeLabel": "ইতিহাসের রেঞ্জ",
    "history.reportBestPost": "পিরিয়ডের সেরা পোস্ট",
    "history.reportChange": "ফলোয়ার পরিবর্তন",
    "history.reportEngagement": "এনগেজমেন্ট",
    "history.reportEr": "এনগেজমেন্ট রেট",
    "history.reportFollowers": "ফলোয়ার",
    "history.reportMonth": "মাস (৩০ দিন)",
    "history.reportPosts": "প্রকাশিত পোস্ট",
    "history.reportReach": "রিচ",
    "history.reportTitle": "রিপোর্ট",
    "history.reportViews": "ভিউ",
    "history.reportVisits": "প্রোফাইল ভিজিট",
    "history.reportWeek": "সপ্তাহ (৭ দিন)",
    "history.severityCritical": "গুরুতর",
    "history.severityInfo": "তথ্য",
    "history.severitySuccess": "সাফল্য",
    "history.severityWarning": "সতর্কতা",
    "history.statusError": "ইতিহাস লোড করা যায়নি — আবার চেষ্টা করুন।",
    "history.statusReady": "{n}টি স্ন্যাপশট · {from} – {to}",
    "history.title": "ইতিহাস ও রিপোর্ট",
    "history.tryAgain": "আবার চেষ্টা করুন",
    "history.unfollowsMonth": "এই মাসে আনফলো",
    "history.watchlistNotAvailable": "ওয়াচলিস্ট সতর্কতা এখনো পাওয়া যাচ্ছে না — সংরক্ষিত ওয়াচলিস্ট পড়ার এন্ডপয়েন্ট এখনো নেই। ওয়াচলিস্ট এলে একই থ্রেশহোল্ডে সতর্কতা আসবে।",
    "history.watchlistTitle": "ওয়াচলিস্ট সতর্কতা",
    "automation.backend.likeEndpoint": "লাইক এন্ডপয়েন্ট: এখনো আসেনি (POST /api/comments/like)।",
    "automation.backend.local": "সেটিংস আপাতত শুধু এই ব্রাউজারেই সংরক্ষিত হচ্ছে।",
    "automation.backend.queueEndpoint": "কমেন্ট কিউ এন্ডপয়েন্ট: উপলভ্য (GET /api/comments)।",
    "automation.backend.replyEndpoint": "রিপ্লাই এন্ডপয়েন্ট আছে: POST /api/comments/reply (অনুমোদন বাধ্যতামূলক)।",
    "automation.backend.storageEndpoint": "এই সীমাগুলোর সার্ভার-পক্ষের সংরক্ষণ: এখনো আসেনি।",
    "automation.backend.title": "ব্যাকএন্ড অবস্থা",
    "automation.dm.desc": "অটোমেটিক ডাইরেক্ট মেসেজ বন্ধ আছে, এখান থেকে চালু করা যাবে না।",
    "automation.dm.off": "বন্ধ — আপনার নির্দেশে",
    "automation.dm.title": "অটো DM",
    "automation.intro": "অটো রিপ্লাই ও লাইক বন্ধই থাকে — আপনি চালু না করলে চলবে না। শুধু বাছা ভিডিওতে, নিরাপদ সীমার মধ্যে। আপনার অনুমোদন ছাড়া কোনো রিপ্লাই কখনো পোস্ট হয় না।",
    "automation.like.desc": "বাছা ভিডিওর কমেন্টে অটোমেটিক লাইক দেবে।",
    "automation.like.notAvailable": "এখনো আসেনি — কমেন্টে লাইক দেওয়ার কোনো এন্ডপয়েন্ট এখনো নেই।",
    "automation.like.title": "কমেন্ট লাইক",
    "automation.limits.cap": "প্রতি মিনিটে সর্বোচ্চ রিপ্লাই",
    "automation.limits.capHint": "ডিফল্ট ২ · অনুমোদিত ১–৮",
    "automation.limits.clamped": "অনুমোদিত সীমার মধ্যে মানিয়ে নেওয়া হয়েছে।",
    "automation.limits.gap": "প্রতি অ্যাকশনের মাঝে বিরতি",
    "automation.limits.gapHint": "ডিফল্ট ২০ সেকেন্ড · অনুমোদিত ১০–১২০ সেকেন্ড",
    "automation.limits.seconds": "সেকেন্ড",
    "automation.limits.title": "নিরাপদ সীমা",
    "automation.mode.automatic": "অটোমেটিক (সব ভিডিও)",
    "automation.mode.automaticDesc": "সব ভিডিওতে চলবে। শুধু তখনই বাছুন, যখন আপনি স্পষ্টভাবে এটাই চান।",
    "automation.mode.automaticWarn": "অটোমেটিক মোড সব ভিডিওতে চলে — শুধু তখনই চালু করুন, যখন আপনি সত্যিই এটাই চান।",
    "automation.mode.perVideo": "শুধু বাছা ভিডিওতে",
    "automation.mode.perVideoDesc": "শুধু যে ভিডিওগুলো আপনি একটা একটা করে বাছবেন, সেগুলোতেই চলবে।",
    "automation.mode.title": "অটোমেশন কোথায় চলবে",
    "automation.reply.desc": "আপনার নিজের পোস্টের কমেন্টের উত্তর খসড়া করে। প্রতিটি রিপ্লাই পোস্টের আগে আপনার অনুমোদন লাগবেই।",
    "automation.reply.queueNote": "কমেন্ট কিউ দরকার — এখনো আসেনি, তাই এখনো কোনো রিপ্লাই পাঠানো হচ্ছে না।",
    "automation.reply.title": "অটো কমেন্ট রিপ্লাই",
    "automation.reset": "নিরাপদ ডিফল্টে ফেরত",
    "automation.status.allOff": "সব অটোমেশন বন্ধ আছে",
    "automation.status.savedNotRunning": "পছন্দ সংরক্ষিত হয়েছে — এখনো কিছু চলছে না",
    "automation.switch.off": "বন্ধ",
    "automation.switch.on": "চালু",
    "automation.throttle.desc": "ড্রাফট সিঙ্ক সর্বোচ্চ ১৫ মিনিটে একবার হয় (সার্ভার-পক্ষে, যখন আসবে)।",
    "automation.throttle.title": "ড্রাফট সিঙ্ক থ্রটল",
    "automation.title": "অটোমেশন সুরক্ষা",
    "automation.videos.count": "{n}টি ভিডিও বাছা হয়েছে",
    "automation.videos.empty": "এখনো কোনো ভিডিও বাছা হয়নি। কমেন্ট কিউ এলে কমেন্ট সেকশন থেকে ভিডিও বাছুন।",
    "automation.videos.title": "বাছা ভিডিও",
    "muse.do1": "আপনার সংখ্যাগুলো বাংলায় বুঝিয়ে দেবে",
    "muse.do2": "কমেন্টের রিপ্লাইয়ের খসড়া বানাবে — আপনি অনুমোদন দিলে তবেই পোস্ট হবে",
    "muse.do3": "পরের ভিডিওর সাজেশন দেবে — দেখে বা রিমিক্স করার মতো আসল Reel লিংকসহ",
    "muse.do4": "ক্যাপশন ও পরের ধাপের সাজেশনের খসড়া বানাবে",
    "muse.doNote": "আপনার অনুমোদন ছাড়া কিছু পোস্ট, রিপ্লাই বা বদলানো হয় না।",
    "muse.doTitle": "Muse কী কী করতে পারে",
    "muse.enableHint": "ডিফল্ট: বন্ধ। শুধু তখনই চালু করুন, যখন আপনি চান Muse আপনার তথ্য পড়ে রিপ্লাই ও সাজেশনের খসড়া বানাক।",
    "muse.enableLabel": "Muse-কে অ্যাক্সেস দিন",
    "muse.intro": "Muse আপনার Instagram তথ্য পড়ে সাহায্য করবে — শুধু যখন আপনি চালু করবেন। ডিফল্টভাবে বন্ধ থাকে, আর আপনার অনুমোদন ছাড়া কিছু পোস্ট বা বদলানো হয় না।",
    "muse.keyActive": "সক্রিয় কী",
    "muse.keyCopied": "কপি হয়েছে",
    "muse.keyCopy": "কী কপি করুন",
    "muse.keyCreate": "কী বানান",
    "muse.keyCreatedLabel": "তৈরি",
    "muse.keyDismiss": "সংরক্ষণ করেছি — কী লুকান",
    "muse.keyHashLabel": "কী-র ফিঙ্গারপ্রিন্ট (SHA-256)",
    "muse.keyNone": "এখনো কোনো কী নেই",
    "muse.keyOnceTitle": "আপনার নতুন কী — শুধু একবারই দেখানো হবে",
    "muse.keyOnceWarning": "এখনই কপি করে নিরাপদ ভল্টে রাখুন। এটি আর দেখানো হবে না, আর চ্যাট, লগ বা ফাইলে কখনো লেখা হয় না।",
    "muse.keyRevoke": "কী বাতিল করুন",
    "muse.keyRevokeConfirm": "বাতিল নিশ্চিত করতে আবার চাপুন",
    "muse.keyRotate": "কী বদলান",
    "muse.keyStatusLabel": "কী",
    "muse.keyTitle": "Muse কী",
    "muse.keyVaultNote": "কী Muse-র কাছে যাবে শুধু নিরাপদ ভল্ট ফ্লো দিয়ে — চ্যাটে নয়।",
    "muse.lastChecked": "সর্বশেষ যাচাই: {date}",
    "muse.never1": "আপনার Instagram অ্যাক্সেস টোকেন দেখা বা ব্যবহার করা",
    "muse.never2": "আপনার পাসওয়ার্ড, OTP বা কোনো সিক্রেট দেখা",
    "muse.never3": "আপনার অনুমোদন ছাড়া পোস্ট, রিপ্লাই বা কোনো পরিবর্তন",
    "muse.never4": "অ্যাকাউন্টের কোনো সেটিং বদলানো, বা স্বয়ংক্রিয় DM পাঠানো",
    "muse.never5": "অন্য কোনো অ্যাকাউন্টের কিছু বদলানো",
    "muse.neverTitle": "Muse যা কখনো করতে পারে না",
    "muse.notAvailableDetail": "Muse অ্যাক্সেসের ব্যাকএন্ড (/api/muse/*) এখনো বানানো হয়নি। ব্যাকএন্ড টিম এটি দিলে কী বানানো, বাতিল, বদলানো ও অবস্থা দেখা চালু হবে। এখানে কিছু বানানো হয়নি।",
    "muse.notLoggedInDetail": "আগে Instagram-এ লগইন করুন — Muse অ্যাক্সেস আপনার নিজের সংযুক্ত অ্যাকাউন্টের সঙ্গে বাঁধা।",
    "muse.read1": "প্রোফাইল, ফলোয়ার, ফলোয়িং ও পোস্টের সংখ্যা",
    "muse.read2": "ভিউ, রিচ ও প্রোফাইল ভিজিট",
    "muse.read3": "আপনার পোস্ট — লাইক, কমেন্ট, শেয়ার ও সেভসহ",
    "muse.read4": "দৈনিক স্ন্যাপশট ও গ্রোথের ইতিহাস",
    "muse.read5": "আপনার নিজের পোস্টের কমেন্ট — রিপ্লাইয়ের খসড়ার জন্য",
    "muse.readNote": "কমেন্ট পড়তে কমেন্ট-সিঙ্ক এন্ডপয়েন্ট দরকার, যা এখনো বানানো হয়নি।",
    "muse.readTitle": "Muse কী কী পড়তে পারে",
    "muse.status.checking": "যাচাই করা হচ্ছে…",
    "muse.status.notLoggedIn": "আগে Instagram-এ লগইন করুন",
    "muse.status.off": "বন্ধ",
    "muse.status.on": "চালু",
    "muse.status.unavailable": "এখনো উপলভ্য নয়",
    "muse.title": "Muse ব্যবস্থাপনা",
    "muse.toggleUnavailable": "Muse অ্যাক্সেস এখনো চালু করা যাবে না — ব্যাকএন্ড (/api/muse/*) উপলভ্য নয়।",
    "muse.tryAgain": "আবার যাচাই করুন",
    "livescan.accountTitle": "পুরো অ্যাকাউন্ট",
    "livescan.backgroundNote": "ব্যাকগ্রাউন্ড রিফ্রেশ (প্রতি ৩০ মিনিটে) আলাদা — লাইভ সেশনের বাইরেও তথ্য তাজা রাখে।",
    "livescan.comments": "কমেন্ট",
    "livescan.countdown": "{m}:{ss} বাকি",
    "livescan.endManual": "সর্বশেষ স্ক্যান শেষ হয়েছে: আপনি থামিয়েছেন।",
    "livescan.endOffline": "সর্বশেষ স্ক্যান শেষ হয়েছে: সংযোগ বিচ্ছিন্ন (পরপর ৩টি টিক ব্যর্থ)।",
    "livescan.endRateLimited": "সর্বশেষ স্ক্যান শেষ হয়েছে: Instagram থেকে রেট লিমিট (১৫ মিনিট কুলডাউন)।",
    "livescan.endTimeout": "সর্বশেষ স্ক্যান শেষ হয়েছে: সময় শেষ (৫ মিনিট)।",
    "livescan.endTokenExpired": "সর্বশেষ স্ক্যান শেষ হয়েছে: স্ক্যান চলাকালীন লগইনের মেয়াদ শেষ।",
    "livescan.followers": "ফলোয়ার",
    "livescan.following": "ফলোয়িং",
    "livescan.gateAlreadyActive": "একটি স্ক্যান ইতিমধ্যে চলছে — {m}:{ss} বাকি।",
    "livescan.gateCooldown": "রেট লিমিট পৌঁছে গেছে। {mm}:{ss} পর আবার শুরু করা যাবে।",
    "livescan.gateHourlyLimit": "এই ঘণ্টার স্ক্যানটি ব্যবহার হয়ে গেছে। {mm}:{ss} পর আবার শুরু করা যাবে।",
    "livescan.gateNotConnected": "লাইভ স্ক্যান শুরু করতে Instagram সংযুক্ত করুন।",
    "livescan.gateTokenExpired": "আপনার Instagram লগইনের মেয়াদ শেষ — আবার সংযুক্ত করুন, তারপর স্ক্যান শুরু করুন।",
    "livescan.intro": "৫ মিনিট ধরে লাইভ দেখুন কী বাড়ছে — প্রতি ভিডিওতে ও পুরো অ্যাকাউন্টে। ঘণ্টায় ১টি সেশন।",
    "livescan.lastUpdated": "সর্বশেষ আপডেট {time} IST",
    "livescan.likes": "লাইক",
    "livescan.neverUpdated": "সর্বশেষ আপডেট —",
    "livescan.posts": "পোস্ট",
    "livescan.profileViews": "প্রোফাইল ভিউ",
    "livescan.reach": "রিচ",
    "livescan.rules": "৫ মিনিটের সেশন · প্রতি ৫ সেকেন্ডে পোল (৬০ টিক) · ঘণ্টায় ১ সেশন · রেট লিমিটের পর ১৫ মিনিট কুলডাউন",
    "livescan.saves": "সেভ",
    "livescan.serverNote": "সার্ভার-পক্ষের সেশন-সীমা এখনো উপলভ্য নয় — Worker-এ লাইভ-স্ক্যান এন্ডপয়েন্ট নেই, তাই ঘণ্টায় ১টির সীমা ও কুলডাউন শুধু এই ব্রাউজারেই কার্যকর হয়।",
    "livescan.shares": "শেয়ার",
    "livescan.sinceStart": "শুরু থেকে",
    "livescan.stale": "তাজা নয় — {time} IST-এর তথ্য",
    "livescan.start": "লাইভ স্ক্যান শুরু করুন",
    "livescan.statusBlocked": "উপলভ্য নয়",
    "livescan.statusCooldown": "কুলডাউন চলছে",
    "livescan.statusIdle": "বন্ধ আছে",
    "livescan.statusLive": "লাইভ",
    "livescan.stop": "স্ক্যান থামান",
    "livescan.tick": "{n}/৬০ টিক",
    "livescan.title": "লাইভ স্ক্যান",
    "livescan.videoComments": "কমেন্ট",
    "livescan.videoLikes": "লাইক",
    "livescan.videoViews": "ভিউ",
    "livescan.videoReach": "রিচ",
    "livescan.videosEmpty": "এই সেশনে এখনো কোনো ভিডিও আসেনি। প্রথম টিকের পর এখানে ভিডিও দেখা যাবে।",
    "livescan.videosNote": "লাইক ও কমেন্ট লাইভে বদলায়। ভিউ ও রিচ আসে প্রতি-ভিডিও ইনসাইট থেকে (প্রতি ৩০ মিনিটে সংরক্ষিত) — যে ভিডিওর জন্য আছে সেটাই দেখানো হয়।",
    "livescan.videosTitle": "প্রতি ভিডিও",
    "livescan.views": "ভিউ",
    "dash.reports.note": "রিপোর্ট History সেকশনে থাকে — সাপ্তাহিক ও মাসিক সারাংশ, এক্সপোর্ট ও গোল সব সেখানেই।",
    "dash.reports.openHistory": "History খুলুন",
  },
};

let lang = "en";
try {
  const saved = window.localStorage.getItem("nv-lang");
  if (saved === "bn" || saved === "en") lang = saved;
} catch { /* storage unavailable — stay on default EN */ }

function t(key, vars) {
  let s = (STRINGS[lang] && STRINGS[lang][key]) || STRINGS.en[key] || key;
  if (vars) for (const k of Object.keys(vars)) s = s.replace("{" + k + "}", String(vars[k]));
  return s;
}

function setText(node, text) {
  if (node) node.textContent = text;
}

/* ------------------------------------------------------------------ */
/* Theme — Light default, Dark on toggle. W5 owns the CSS tokens.     */
/* ------------------------------------------------------------------ */
let theme = "light";
try {
  const savedTheme = window.localStorage.getItem("nv-theme");
  if (savedTheme === "dark" || savedTheme === "light") {
    theme = savedTheme;
  } else if (window.matchMedia && window.matchMedia("(prefers-color-scheme: dark)").matches) {
    theme = "dark";
  }
} catch { /* stay on Light */ }

function applyTheme() {
  document.documentElement.setAttribute("data-theme", theme);
  const btn = $("themeToggle");
  if (btn) {
    /* W5's button holds two icons — toggle them, never wipe the markup. */
    const moon = $("themeIconMoon");
    const sun = $("themeIconSun");
    if (moon) moon.hidden = theme !== "light";
    if (sun) sun.hidden = theme !== "dark";
    btn.setAttribute("aria-label", t("header.themeToggle"));
  }
  try { window.localStorage.setItem("nv-theme", theme); } catch { /* ignore */ }
}

function toggleTheme() {
  theme = theme === "dark" ? "light" : "dark";
  applyTheme();
}

/* ------------------------------------------------------------------ */
/* Inline SVG icons (no emoji icons).                                 */
/* ------------------------------------------------------------------ */
const SVG_NS = "http://www.w3.org/2000/svg";
const ICON_PATHS = {
  heart:
    "M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z",
  comment:
    "M20 2H4c-1.1 0-1.99.9-1.99 2L2 22l4-4h14c1.1 0 2-.9 2-2V4c0-1.1-.9-2-2-2z",
  /* W5 bug 4/7: placeholder tile + views/reach meta icons. */
  image:
    "M21 19V5c0-1.1-.9-2-2-2H5c-1.1 0-2 .9-2 2v14c0 1.1.9 2 2 2h14c1.1 0 2-.9 2-2zM8.5 13.5l2.5 3.01L14.5 12l4.5 6H5l3.5-4.5z",
  eye:
    "M12 4.5C7 4.5 2.73 7.61 1 12c1.73 4.39 6 7.5 11 7.5s9.27-3.11 11-7.5c-1.73-4.39-6-7.5-11-7.5zM12 17c-2.76 0-5-2.24-5-5s2.24-5 5-5 5 2.24 5 5-2.24 5-5 5zm0-8c-1.66 0-3 1.34-3 3s1.34 3 3 3 3-1.34 3-3-1.34-3-3-3z",
  trendingUp:
    "M16 6l2.29 2.29-4.88 4.88-4-4L2 16.59 3.41 18l6-6 4 4 6.3-6.29L22 12V6h-6z",
};

function svgIcon(name, size) {
  const svg = document.createElementNS(SVG_NS, "svg");
  svg.setAttribute("viewBox", "0 0 24 24");
  svg.setAttribute("width", String(size || 16));
  svg.setAttribute("height", String(size || 16));
  svg.setAttribute("aria-hidden", "true");
  svg.setAttribute("fill", "currentColor");
  const path = document.createElementNS(SVG_NS, "path");
  path.setAttribute("d", ICON_PATHS[name]);
  svg.appendChild(path);
  return svg;
}

function metaStat(iconName, valueText) {
  const s = document.createElement("span");
  s.className = "meta-item";
  s.appendChild(svgIcon(iconName, 16));
  s.appendChild(document.createTextNode(" " + valueText));
  return s;
}

/* W5 bug 7: icon + label + value, so a bare "—" is readable
   ("Views —" / "Reach —" instead of a lone dash). */
function metaLabeledStat(iconName, label, valueText) {
  const s = document.createElement("span");
  s.className = "meta-item";
  s.appendChild(svgIcon(iconName, 16));
  s.appendChild(document.createTextNode(" " + label + " " + valueText));
  return s;
}

/* W5 bug 4: themed placeholder tile shown when a thumbnail cannot be
   loaded (expired signed Instagram CDN URL is the known cause). The
   full fix — R2 blob storage — still needs the user's R2 decision
   and is NOT started here; this only stops the white hole. */
function mediaThumbFallback(m) {
  const tile = document.createElement("div");
  tile.className = "media-thumb-fallback";
  tile.appendChild(svgIcon("image", 28));
  const label = document.createElement("span");
  label.className = "media-thumb-fallback-text";
  label.textContent = t("posts.thumbUnavailable");
  tile.appendChild(label);
  if (m && m.media_type) {
    const type = document.createElement("span");
    type.className = "media-thumb-fallback-type";
    type.textContent = m.media_type;
    tile.appendChild(type);
  }
  return tile;
}

/* ------------------------------------------------------------------ */
/* State + small helpers                                              */
/* ------------------------------------------------------------------ */
const views = ["view-loading", "view-connect", "view-dashboard", "view-error"];
let currentView = "view-loading";
let statusState = { state: "checking", username: null };
let lastSessionCheckAt = 0;
let lastMediaItems = [];
let lastProfileMediaCount = null; /* Graph /api/profile media_count (user-node counter) */
let lastMediaPaging = null;
let lastError = null; /* { message, technical, retry, connectNote } */

/* B9 integration — which tab sections have been mounted (set by the
   integration block at the end of this file). applyLang() uses these so
   a language switch only re-renders sections that are already live. */
const nvMounted = { content: false, comments: false, trends: false, history: false, settings: false };
let pendingConnectNote = null;
let errorRetry = null;
let mediaBannerAction = "reload"; /* 'reload' | 'connect' | 'boot' */
let mediaBannerKey = null; /* i18n key for the banner text, so a language switch re-applies the same message */

function fmt(n) {
  return typeof n === "number" ? n.toLocaleString("en-US") : "—";
}

/* W5 bug 7: IST calendar date for a Graph timestamp. Invalid or missing
   timestamps return "" so no date is ever invented. */
function fmtDateIST(ts) {
  if (!ts) return "";
  const d = new Date(ts);
  if (isNaN(d.getTime())) return "";
  try {
    return new Intl.DateTimeFormat(lang === "bn" ? "bn-IN" : "en-IN", {
      timeZone: "Asia/Kolkata", year: "numeric", month: "short", day: "numeric",
    }).format(d);
  } catch (e) {
    return "";
  }
}

function show(id) {
  currentView = id;
  for (const v of views) {
    const el = $(v);
    if (el) el.hidden = v !== id;
  }
  const refresh = $("refreshBtn");
  if (refresh) refresh.hidden = id !== "view-dashboard";
  const headerConnect = $("headerConnectBtn");
  if (headerConnect) headerConnect.hidden = id === "view-dashboard";
  /* Disconnect: shown only when connected on the dashboard. The button
     calls the logout endpoint (POST /auth/logout, falling back to
     /api/disconnect); on failure it shows the honest error instead of
     doing nothing. */
  const disconnect = $("disconnectBtn");
  if (disconnect) disconnect.hidden = !(id === "view-dashboard" && statusState.state === "connected");
}

function setStatus(state, username) {
  statusState = { state, username: username || null };
  const pill = $("statusPill");
  if (!pill) return;
  pill.classList.remove("is-connected", "is-checking");
  if (state === "connected") pill.classList.add("is-connected");
  else if (state === "checking") pill.classList.add("is-checking");
  const txt = $("statusText") || pill;
  if (state === "connected") {
    setText(txt, username ? t("status.connected", { username }) : t("status.notConnected"));
  } else if (state === "not-connected") {
    setText(txt, t("status.notConnected"));
  } else {
    setText(txt, t("status.checking"));
  }
}

async function fetchJson(path, opts) {
  /* F-perf: callers may pass opts.timeoutMs (ms) for a shorter abort
     budget; the default stays 30s so every other caller is unchanged.
     timeoutMs is not a fetch option — it is stripped before fetch(). */
  const allOpts = opts || {};
  const timeoutMs = (typeof allOpts.timeoutMs === "number" && allOpts.timeoutMs > 0) ? allOpts.timeoutMs : 30000;
  const fetchOpts = Object.assign({}, allOpts);
  delete fetchOpts.timeoutMs;
  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), timeoutMs);
  try {
    const res = await fetch(API_BASE + path, Object.assign({ credentials: "include", signal: ctrl.signal }, fetchOpts));
    const data = await res.json().catch(() => ({}));
    return { res, data };
  } finally {
    clearTimeout(timer);
  }
}

/* Friendly one-line message for a failed API call. Raw status/error
   codes never go on screen — they go in the <details> line only. */
function friendlyFor(res, data) {
  if (!res) return t("load.errNetwork");
  const code = (data && data.error) || "";
  if (res.status === 401) return t("session.reasonUnresolved");
  if (res.status === 502 && code === "no_page_linked") return t("session.reasonUnresolved");
  if (res.status === 502) return t("load.errLoad");
  return t("load.errLoad");
}

function technicalLine(res, data) {
  if (!res) return "";
  const code = (data && data.error) || "";
  return "HTTP " + res.status + (code ? " · " + code : "");
}

/* ------------------------------------------------------------------ */
/* Error view — friendly line + Try again + Connect again.            */
/* 502 stays in the error view: retry re-loads the dashboard, it     */
/* never auto-flips to the connect view. Only pressing                */
/* "Connect Instagram again" shows the connect view. (W3 F8/F9,      */
/* parent follow-up: no error ↔ connect loop.)                        */
/* ------------------------------------------------------------------ */
function errorBodyEl() {
  return document.querySelector('#view-error [data-i18n="error.body"]');
}

function errorDetailsEl() {
  return document.querySelector("#view-error details");
}

function showError(opts) {
  /* W4 audit-fix (bug 3): never show the error view with an empty
     body — fall back to the honest generic load error (EN+BN). */
  const safeMessage = (opts.message && String(opts.message).trim())
    ? opts.message
    : t("load.errLoad");
  opts = Object.assign({}, opts, { message: safeMessage });
  lastError = opts;
  errorRetry = opts.retry || null;
  pendingConnectNote = opts.connectNote || null;
  setText(errorBodyEl(), opts.message);
  const tech = $("errorText");
  const details = errorDetailsEl();
  if (tech) setText(tech, opts.technical || "");
  if (details) details.hidden = !opts.technical;
  const again = $("connectAgainBtn");
  if (again) again.hidden = opts.connectAgain === false;
  show("view-error");
}

/* ------------------------------------------------------------------ */
/* Connect view                                                       */
/* ------------------------------------------------------------------ */
function showConnect(note) {
  const noteEl = $("sessionNote");
  if (noteEl) {
    if (note) {
      noteEl.hidden = false;
      noteEl.textContent = note;
    } else {
      noteEl.hidden = true;
      noteEl.textContent = "";
    }
  }
  setStatus("not-connected");
  show("view-connect");
}

/* W3 F7: show the session reason, not a bare connect screen. */
function reasonNote(reason) {
  if (reason === "ig_unresolved") return t("session.reasonUnresolved");
  if (reason === "no_token") return t("session.reasonNoToken");
  return null;
}

/* ------------------------------------------------------------------ */
/* Profile + media rendering                                          */
/* ------------------------------------------------------------------ */
function renderProfile(p) {
  const pic = $("profilePic");
  if (pic) {
    if (p.profile_picture_url) {
      pic.src = p.profile_picture_url;
      pic.hidden = false;
    } else {
      pic.hidden = true;
    }
  }
  setText($("profileUsername"), p.username ? "@" + p.username : "");
  setText($("profileName"), p.name || "");
  /* No account-type label: the Graph API has no such field (W1), and
     no type is ever invented from anywhere else. */
  setText($("profileBio"), p.biography || "");
  const site = $("profileWebsite");
  if (site) {
    site.textContent = "";
    if (p.website) {
      const a = document.createElement("a");
      a.href = p.website;
      a.target = "_blank";
      a.rel = "noopener";
      a.textContent = p.website;
      site.appendChild(a);
    }
  }
  setText($("statFollowers"), fmt(p.followers_count));
  setText($("statFollowing"), fmt(p.follows_count));
  setText($("statPosts"), fmt(p.media_count));
  /* H-count: remember the profile counter so the grid can reconcile
     against it (syncPostCount) instead of showing two numbers. */
  lastProfileMediaCount = typeof p.media_count === "number" ? p.media_count : null;
  const sync = $("lastSync");
  if (sync) {
    setText(sync, t("profile.lastSync", { date: new Date().toLocaleString(lang === "bn" ? "bn-IN" : "en-IN") }));
    sync.hidden = false;
  }
}

/* G-bappa — caption @mentions that are not the logged-in account.
   /api/media returns only the logged-in account's own media edge and
   carries no username field, so the only other handle a card can show
   is an @mention inside that post's own caption (a collab / tagged
   post). Returns the mentioned handles (lower-cased, de-duplicated),
   or []. The owner's own handle in their own caption is not a collab. */
function collabMentionsInCaption(caption) {
  if (typeof caption !== "string" || !caption) return [];
  var owner = "";
  try {
    owner = (statusState && typeof statusState.username === "string" ? statusState.username : "").toLowerCase();
  } catch (e) { owner = ""; }
  var out = [];
  var re = /(?:^|[\s.,;:!?()[\]"'“”‘’])@([A-Za-z0-9._]{1,30})/g;
  var match;
  while ((match = re.exec(caption)) !== null) {
    var handle = match[1].toLowerCase().replace(/\.+$/, "");
    if (!handle || handle === owner || out.indexOf(handle) !== -1) continue;
    out.push(handle);
  }
  return out;
}

function mediaCard(m) {
  const card = document.createElement("article");
  card.className = "media-card card";
  /* Bug 4 — thumbnail fallback: a failed load (often an expired signed
     CDN URL) must never leave a white hole. One retry with the same
     URL, then the themed placeholder tile. If there is no thumbnail
     URL at all, the placeholder shows straight away. */
  const thumb = document.createElement("div");
  thumb.className = "media-thumb";
  const imgSrc = m.r2_thumbnail_url || m.thumbnail_url || m.media_url || "";
  if (imgSrc) {
    const img = document.createElement("img");
    img.src = imgSrc;
    img.alt = (m.caption || "Instagram post").slice(0, 120);
    img.loading = "lazy";
    img.addEventListener("error", function onThumbError() {
      if (!img.dataset.nvRetried) {
        img.dataset.nvRetried = "1";
        img.src = imgSrc; /* one retry, same signed URL */
      } else {
        img.removeEventListener("error", onThumbError);
        img.replaceWith(mediaThumbFallback(m));
      }
    });
    thumb.appendChild(img);
  } else {
    thumb.appendChild(mediaThumbFallback(m));
  }
  card.appendChild(thumb);
  /* Bug 7 — date (IST, from timestamp) + media-type badge. Either is
     omitted when its field is missing; nothing is invented. */
  const head = document.createElement("div");
  head.className = "media-head";
  const dateText = fmtDateIST(m.timestamp);
  if (dateText) {
    const d = document.createElement("span");
    d.className = "media-date";
    d.textContent = dateText;
    head.appendChild(d);
  }
  if (m.media_type) {
    const badge = document.createElement("span");
    badge.className = "media-type-badge";
    badge.textContent = m.media_type;
    head.appendChild(badge);
  }
  /* G-bappa — "Collab" badge: marks a card whose own caption @mentions
     another account, so it is never mistaken for another account's
     data leaking into the grid. */
  var collabMentions = collabMentionsInCaption(m.caption);
  if (collabMentions.length) {
    const collabBadge = document.createElement("span");
    collabBadge.className = "media-type-badge media-collab-badge";
    collabBadge.textContent = t("posts.collab");
    collabBadge.title = "@" + collabMentions.join(", @");
    head.appendChild(collabBadge);
  }
  if (head.childNodes.length) card.appendChild(head);
  const meta = document.createElement("div");
  meta.className = "media-meta";
  meta.appendChild(metaStat("heart", fmt(m.like_count)));
  meta.appendChild(metaStat("comment", fmt(m.comments_count)));
  /* Per-post views/reach come only from /api/insights?media_id=
     (B1/B2 probe — not duplicated here); /api/media has no such
     fields, so this list shows "—" honestly. If the Worker ever
     returns m.views / m.reach, they are shown instead. 0 stays 0. */
  meta.appendChild(metaLabeledStat("eye", t("posts.viewsLabel"), fmt(m.views)));
  meta.appendChild(metaLabeledStat("trendingUp", t("posts.reachLabel"), fmt(m.reach)));
  if (m.permalink) {
    const link = document.createElement("a");
    link.href = m.permalink;
    link.target = "_blank";
    link.rel = "noopener";
    link.textContent = t("posts.viewOnInstagram");
    meta.appendChild(link);
  }
  card.appendChild(meta);
  if (m.caption) {
    const cap = document.createElement("p");
    cap.className = "media-caption";
    cap.textContent = m.caption;
    card.appendChild(cap);
  }
  return card;
}

/* H-count: dedupe by media id (keep first occurrence). The initial load
   never deduped, and Load-more only deduped the merge — so a duplicate id
   anywhere in one /api/media page could reach the grid. Items without an
   id cannot be proven duplicates, so they are kept. */
function dedupeMedia(items) {
  if (!Array.isArray(items)) return [];
  const seen = new Set();
  const out = [];
  for (const m of items) {
    if (m && m.id) {
      if (seen.has(m.id)) continue;
      seen.add(m.id);
    }
    out.push(m);
  }
  return out;
}

/* H-count: the header post count IS the deduped grid count — once the grid
   is fully loaded. Graph's /media edge and the profile's media_count are
   two different counters and Meta does not guarantee they agree (live
   2026-11-26: profile 33, edge 35) — so once everything is loaded the
   header follows the list actually shown, and when the two disagree the
   profile counter is named honestly in the note instead of a second
   headline number. While a page is partial (Load more still available)
   or nothing loaded, the header keeps the profile counter. */
function syncPostCount() {
  const stat = $("statPosts");
  const note = $("statPostsNote");
  if (!stat) return;
  /* Partial page (Load more still available) or nothing loaded: the grid
     is not the whole account yet, so the header keeps the profile
     counter. Only a fully loaded grid reconciles the header. */
  const hasMore = !!(lastMediaPaging && lastMediaPaging.next);
  if (!lastMediaItems.length || hasMore) {
    if (typeof lastProfileMediaCount === "number") setText(stat, fmt(lastProfileMediaCount));
    if (note) note.hidden = true;
    return;
  }
  setText(stat, fmt(lastMediaItems.length));
  if (note) {
    if (typeof lastProfileMediaCount === "number" && lastProfileMediaCount !== lastMediaItems.length) {
      setText(note, t("posts.countNote", { profile: fmt(lastProfileMediaCount), shown: fmt(lastMediaItems.length) }));
      note.hidden = false;
    } else {
      note.hidden = true;
    }
  }
}

function renderMedia(items) {
  /* Choke point: whatever the caller passes, only deduped items are
     rendered, counted and totalled — grid, header and totals can never
     disagree with each other again. */
  items = dedupeMedia(items);
  lastMediaItems = items;
  const grid = $("mediaGrid");
  if (!grid) return;
  grid.textContent = "";
  const empty = $("mediaEmpty");
  if (empty) empty.hidden = items.length !== 0;
  for (const m of items) grid.appendChild(mediaCard(m));
  renderMediaTotals(items);
  const count = $("mediaCount");
  if (count) {
    setText(count, items.length ? t("posts.count", { n: items.length }) : "");
    count.hidden = items.length === 0;
  }
  updateLoadMore();
  syncPostCount();
}

/* Bug 7 — totals row above the media list: total likes/comments across
   the posts actually loaded (never invented; 0 stays 0). Views/reach
   have no per-post source in /api/media, so they are honestly marked
   "Not yet available" instead of summed. The row is created on demand
   (same pattern as mediaLoadMore in ensureDashboardExtras) and is
   re-rendered by renderMedia on every language switch. */
function renderMediaTotals(items) {
  let el = $("mediaTotals");
  if (!el) {
    const grid = $("mediaGrid");
    if (!grid) return;
    el = document.createElement("p");
    el.id = "mediaTotals";
    el.className = "media-totals muted small";
    grid.insertAdjacentElement("beforebegin", el);
  }
  if (!items.length) {
    el.hidden = true;
    el.textContent = "";
    return;
  }
  let likes = 0;
  let comments = 0;
  let seen = false;
  for (const m of items) {
    if (typeof m.like_count === "number") { likes += m.like_count; seen = true; }
    if (typeof m.comments_count === "number") { comments += m.comments_count; seen = true; }
  }
  if (!seen) {
    el.hidden = true;
    el.textContent = "";
    return;
  }
  el.textContent =
    t("posts.totals", { n: items.length, likes: fmt(likes), comments: fmt(comments) }) +
    " \u00b7 " +
    t("posts.viewsReachNA");
  el.hidden = false;
}

function updateLoadMore() {
  const btn = $("mediaLoadMore");
  const note = $("mediaMoreNote");
  if (!btn) return;
  const hasMore = !!(lastMediaPaging && lastMediaPaging.next);
  const atCap = lastMediaItems.length >= MEDIA_MAX_LIMIT;
  btn.hidden = !hasMore || atCap;
  if (note) {
    if (hasMore && atCap) {
      setText(note, t("posts.showingRecent", { n: lastMediaItems.length }));
      note.hidden = false;
    } else {
      note.hidden = true;
    }
  }
}

/* Media notice inside the dashboard (partial render: profile stays
   visible when only media fails — W8 item 5). Uses W5's
   #dashboardNotice strip; its single button reloads media, or — for
   an auth failure — takes the user to the connect view. */
/* W4 audit-fix (bug 3): an alert strip must never render with an
   empty message. If the caller passes nothing usable, fall back
   to the honest generic load error (EN+BN) instead of showing a
   bare "Try again". */
function showMediaBanner(message, auth, mode, key) {
  const notice = $("dashboardNotice");
  if (!notice) return;
  const text = (typeof message === "string" && message.trim())
    ? message
    : t(auth ? "posts.errAuth" : "posts.errLoad");
  if (!text || !text.trim()) return;
  notice.hidden = false;
  setText($("dashboardNoticeText"), text);
  mediaBannerAction = auth ? "connect" : (mode === "boot" ? "boot" : "reload");
  /* Remember which message this is, so a language switch re-applies
     the same message instead of falling back to the generic one. */
  mediaBannerKey = key || (auth ? "posts.errAuth" : "posts.errLoad");
  setText($("mediaRetryBtn"), t(auth ? "common.connectAgain" : "common.tryAgain"));
}

function hideMediaBanner() {
  const notice = $("dashboardNotice");
  if (notice) notice.hidden = true;
  /* Clear the text too, so a stale message can never resurface. */
  setText($("dashboardNoticeText"), "");
  mediaBannerKey = null;
}

async function loadMediaOnly() {
  hideMediaBanner();
  try {
    const { res, data } = await fetchJson("/api/media?limit=" + MEDIA_PAGE_LIMIT);
    if (!res.ok) {
      if (res.status === 401) showMediaBanner(t("posts.errAuth"), true);
      else showMediaBanner(t("posts.errLoad"), false);
      return;
    }
    lastMediaItems = dedupeMedia(data.media);
    lastMediaPaging = data.paging || null;
    renderMedia(lastMediaItems);
  } catch (e) {
    showMediaBanner(t("posts.errLoad"), false);
  }
}

/* Paging: the Worker passes Graph's paging through but takes no
   `after` cursor, so "Load more" re-fetches with limit=100 and merges
   by id — more than the first 25 when they exist, never invented. */
async function loadMoreMedia() {
  const btn = $("mediaLoadMore");
  if (btn) btn.disabled = true;
  try {
    const { res, data } = await fetchJson("/api/media?limit=" + MEDIA_MAX_LIMIT);
    if (!res.ok) return;
    const more = Array.isArray(data.media) ? data.media : [];
    const seen = new Set(lastMediaItems.map((m) => m.id));
    for (const m of more) if (m && m.id && !seen.has(m.id)) {
      seen.add(m.id);
      lastMediaItems.push(m);
    }
    /* Belt and braces: the merge above dedupes, but the stored list must
       be deduped as a whole (the first page was never deduped before). */
    lastMediaItems = dedupeMedia(lastMediaItems);
    lastMediaPaging = data.paging || null;
    renderMedia(lastMediaItems);
  } catch (e) {
    /* Keep what is already shown; the button stays usable. */
  } finally {
    if (btn) btn.disabled = false;
  }
}

/* ------------------------------------------------------------------ */
/* F-perf — fast boot: parallel fetch, short timeout + retry, honest  */
/* loading steps, short-lived public-profile cache.                   */
/*                                                                    */
/* Why: boot was T_session (awaited, up to 30s, single attempt) +     */
/* max(T_profile, T_media), showing only "Checking connection…" the   */
/* whole time. On a slow mobile link or in the Space frame any one    */
/* stalled request held the skeleton for 10–30s with no progress,    */
/* no retry and no way out. The Worker itself is fast (measured      */
/* 0.2–0.45s per endpoint from this VM); the wait was the serial     */
/* waterfall + the 30s single-attempt timeout, not the server.        */
/* ------------------------------------------------------------------ */
const BOOT_FETCH_TIMEOUT_MS = 8000;   /* per attempt, boot calls only */
const BOOT_FETCH_RETRIES = 1;         /* -> 2 attempts, ~16s worst case */
const BOOT_RETRY_DELAY_MS = 500;
const BOOT_SLOW_STEP_MS = 8000;       /* when "still loading" is said */
const PROFILE_CACHE_KEY = "nv-profile-cache-v1";
const PROFILE_CACHE_TTL_MS = 10 * 60 * 1000; /* 10 minutes, this tab only */

function bootSleep(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

/* Loading-view step text: which boot step is actually running.
   Uses the existing loading line (no markup/class change — Track A
   owns the look). Falls back silently if the view is not in the DOM. */
function setLoadingStep(key) {
  const el = document.querySelector('#view-loading [data-i18n="loading.checking"]');
  if (el) setText(el, t(key));
}

/* One boot fetch: short budget, one retry on network/timeout only.
   HTTP answers (401/502/…) are returned, never retried — the caller
   decides from the status, exactly as before. */
async function fetchWithRetry(path, opts) {
  let lastErr = null;
  for (let attempt = 0; attempt <= BOOT_FETCH_RETRIES; attempt++) {
    if (attempt > 0) {
      setLoadingStep("loading.retrying");
      await bootSleep(BOOT_RETRY_DELAY_MS);
    }
    try {
      return await fetchJson(path, Object.assign({}, opts, { timeoutMs: BOOT_FETCH_TIMEOUT_MS }));
    } catch (e) {
      lastErr = e;
    }
  }
  throw lastErr;
}

/* Advance the loading step when one parallel call settles, so the
   text tracks real progress instead of freezing on "Checking…".
   Each leg resolves to its {res,data} or null (network/timeout
   after retries) — never a rejection — so the decision below reads
   statuses only and a hung leg can never block the others. */
function bootLeg(promise, stepKey) {
  return promise.then(
    (v) => { if (stepKey) setLoadingStep(stepKey); return v; },
    () => { if (stepKey) setLoadingStep(stepKey); return null; }
  );
}

/* Short-lived cache of PUBLIC profile fields only (username, name,
   bio, website, counts, avatar URL). sessionStorage = this tab only,
   gone when the tab closes. No token is ever stored here — the
   session lives in the httpOnly cookie, which JS cannot read. A
   stale copy can never masquerade as live: the live check below
   replaces it, or flips to the connect view on 401. */
function pickCachedProfileFields(p) {
  if (!p || typeof p !== "object") return null;
  return {
    username: typeof p.username === "string" ? p.username : null,
    name: typeof p.name === "string" ? p.name : "",
    biography: typeof p.biography === "string" ? p.biography : "",
    website: typeof p.website === "string" ? p.website : "",
    followers_count: typeof p.followers_count === "number" ? p.followers_count : null,
    follows_count: typeof p.follows_count === "number" ? p.follows_count : null,
    media_count: typeof p.media_count === "number" ? p.media_count : null,
    profile_picture_url: typeof p.profile_picture_url === "string" ? p.profile_picture_url : "",
  };
}

function readCachedProfile() {
  try {
    const raw = window.sessionStorage.getItem(PROFILE_CACHE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (!parsed || !parsed.profile || typeof parsed.savedAt !== "number") return null;
    if (Date.now() - parsed.savedAt > PROFILE_CACHE_TTL_MS) return null;
    return parsed.profile;
  } catch (e) {
    return null; /* storage blocked (e.g. sandboxed frame): boot without cache */
  }
}

function writeCachedProfile(profile) {
  try {
    const fields = pickCachedProfileFields(profile);
    if (!fields || !fields.username) return;
    window.sessionStorage.setItem(PROFILE_CACHE_KEY, JSON.stringify({ savedAt: Date.now(), profile: fields }));
  } catch (e) { /* storage blocked: live data still renders, just not cached */ }
}

function clearCachedProfile() {
  try { window.sessionStorage.removeItem(PROFILE_CACHE_KEY); } catch (e) { /* ignore */ }
}

async function loadDashboard() {
  setStatus("checking");
  /* F-perf fast path: a fresh cached profile renders at once (no
     skeleton wait on repeat visits), then the live refresh below
     replaces it. The sync line stays hidden for the cached copy —
     it must never claim a fresh sync it did not do. The status
     pill stays "Checking…" until the live check confirms. */
  const cached = readCachedProfile();
  if (cached) {
    renderProfile(cached);
    const syncEl = $("lastSync");
    if (syncEl) syncEl.hidden = true;
    show("view-dashboard");
  } else {
    show("view-loading");
  }
  setLoadingStep("loading.checking");
  /* F-perf slow-load escalation: after 8s with nothing fresh yet,
     say so honestly instead of leaving "Checking connection…" up. */
  const slowTimer = setTimeout(() => setLoadingStep("loading.slow"), BOOT_SLOW_STEP_MS);

  try {
    /* F-perf: the three boot calls are independent, so they run in
       parallel (was: /api/session awaited first, then profile +
       media — boot time was T_session + max(T_profile, T_media)).
       The profile result is authoritative for "connected": a 200
       proves the session, a 401 proves it is gone. /api/session
       only adds the human reason (ig_unresolved / no_token) for
       the connect view. The profile leg is awaited first on its
       own: a hung session/media call must never delay the
       dashboard when the profile already answered. */
    const sessP = bootLeg(fetchWithRetry("/api/session"), "loading.profile");
    const profP = bootLeg(fetchWithRetry("/api/profile"), "loading.posts");
    const medP = bootLeg(fetchWithRetry("/api/media?limit=" + MEDIA_PAGE_LIMIT), null);
    /* The session answer may already be in when the profile decides:
       remember it so a 401 can still show the human reason (e.g.
       no_token) instead of a bare connect screen. Never waited for
       here — the profile decision stays immediate. */
    let sessSeen = null;
    sessP.then((v) => { sessSeen = v; });
    const prof = await profP;
    const profRes = prof && prof.res;

    if (profRes && profRes.ok) {
      const live = prof.data.profile || prof.data;
      renderProfile(live);
      writeCachedProfile(live);
      setStatus("connected", live.username || statusState.username);
      show("view-dashboard");
      hideMediaBanner();
      /* B9 (B1 README step 4): (re)mount the Overview dashboard now that the
         session is live. At boot the shell mounted it while logged out
         (insights 401 -> "session expired" note in the hidden panel);
         this re-fetch clears that and loads real data. Mounted now —
         it does not wait for the media leg below. */
      if (window.NextViralDashboard && typeof window.NextViralDashboard.mountDashboard === "function") {
        try { window.NextViralDashboard.mountDashboard(); } catch (e) { /* dashboard cards stay as rendered */ }
      }
      /* Media renders when it arrives; the profile is already up.
         Media failing no longer fails the whole boot: the profile
         stays visible and the banner explains the posts part
         (W8 item 5, partial render). */
      const med = await medP;
      if (!med || !med.res.ok) {
        if (med && med.res.status === 401) showMediaBanner(t("posts.errAuth"), true);
        else showMediaBanner(t("posts.errLoad"), false);
        lastMediaItems = [];
        lastMediaPaging = null;
        renderMedia([]);
      } else {
        lastMediaItems = dedupeMedia(med.data.media);
        lastMediaPaging = med.data.paging || null;
        renderMedia(lastMediaItems);
      }
      return;
    }

    /* Profile did not prove a live session. A 401 / 502 answers
       immediately — the session leg is not waited for. Only a
       network failure on the profile needs the session answer
       (to tell "logged out" from "offline"). */
    if (profRes && profRes.status === 401) {
      clearCachedProfile();
      /* Reason note when the session already answered connected:false
         (usually it has — it is a D1 lookup, faster than Graph);
         otherwise the bare connect view, as before. */
      return showConnect(sessSeen && sessSeen.res.ok && sessSeen.data && sessSeen.data.connected === false ? reasonNote(sessSeen.data.reason) : null);
    }
    if (profRes && !profRes.ok) {
      /* 502 (incl. no_page_linked): stay in the error view. Retry
         re-runs loadDashboard — it does not flip to connect. The
         user reaches the connect view only via "Connect again". */
      return showError({
        message: friendlyFor(profRes, prof.data),
        technical: technicalLine(profRes, prof.data),
        retry: loadDashboard,
        connectAgain: true,
        connectNote: prof.data && prof.data.error === "no_page_linked" ? t("session.reasonUnresolved") : null,
      });
    }
    const sess = await sessP;
    const sessData = sess && sess.data;
    /* The session answer (when it arrived) still carries the human
       reason for the connect view. */
    if (sess && sess.res.ok && sessData && sessData.connected === false) {
      clearCachedProfile();
      return showConnect(reasonNote(sessData.reason));
    }
    if (sess && sess.res.status === 401) {
      clearCachedProfile();
      return showConnect();
    }
    /* Only the network failed (every attempt timed out or errored).
       With a cached profile the dashboard stays up honestly — a
       banner says the copy is stale and its Try again re-runs the
       boot; any media that did arrive still renders. Without one,
       this is the same network error view as before. */
    if (cached) {
      /* Last known account: the pill reflects it; the banner says
         the data is a saved copy and the refresh failed. */
      setStatus("connected", cached.username || null);
      show("view-dashboard");
      const med = await medP;
      if (med && med.res.ok) {
        lastMediaItems = dedupeMedia(med.data.media);
        lastMediaPaging = med.data.paging || null;
        renderMedia(lastMediaItems);
      } else {
        lastMediaItems = [];
        lastMediaPaging = null;
        renderMedia([]);
      }
      showMediaBanner(t("profile.errRefresh"), false, "boot", "profile.errRefresh");
      return;
    }
    showError({
      message: t("load.errNetwork"),
      technical: "",
      retry: loadDashboard,
      connectAgain: true,
      connectNote: null,
    });
  } catch (e) {
    /* bootLeg never rejects, so this only guards an unexpected
       error in the render path above. */
    if (cached) {
      setStatus("connected", cached.username || null);
      show("view-dashboard");
      showMediaBanner(t("profile.errRefresh"), false, "boot", "profile.errRefresh");
      return;
    }
    showError({
      message: t("load.errNetwork"),
      technical: "",
      retry: loadDashboard,
      connectAgain: true,
      connectNote: null,
    });
  } finally {
    clearTimeout(slowTimer);
  }
}


/* ------------------------------------------------------------------ */
/* Session check — connect-first flow (W3 F7/F9).                     */
/* ------------------------------------------------------------------ */
/* F-perf: the boot gate is now loadDashboard() itself — it fires
   /api/session, /api/profile and /api/media in parallel and decides
   from the profile result (200 = connected, 401 = not), using the
   session answer only for the human reason on the connect view.
   checkSession stays as the named entry point for the recheck paths
   (returning from the login tab, error-view retry fallback) so no
   caller changes. The old serial session gate and its separate
   "load.errSession" branch are gone; its key stays in STRINGS. */
async function checkSession() {
  lastSessionCheckAt = Date.now();
  return loadDashboard();
}

/* W3 F9: returning from the login tab must re-check the session —
   the callback page has no auto-redirect, the user comes back by
   button or by closing the tab. */
function maybeRecheckAfterReturn() {
  if (currentView !== "view-connect") return;
  if (Date.now() - lastSessionCheckAt < 10000) return;
  checkSession();
}
window.addEventListener("pageshow", maybeRecheckAfterReturn);
document.addEventListener("visibilitychange", () => {
  if (!document.hidden) maybeRecheckAfterReturn();
});

/* ------------------------------------------------------------------ */
/* Login — fresh state on every attempt.                               */
/* ------------------------------------------------------------------ */
function loginUrl() {
  const state = (crypto && crypto.randomUUID)
    ? crypto.randomUUID()
    : String(Date.now()) + "-" + Math.random().toString(36).slice(2);
  return LOGIN_URL + "?state=" + encodeURIComponent(state);
}

/* ------------------------------------------------------------------ */
/* Header controls (status pill, language switch, theme toggle).      */
/* W5 built them natively in index.html — wire them; only create    */
/* them here as a fallback if the markup ever lacks them.            */
/* ------------------------------------------------------------------ */
function ensureHeaderControls() {
  const topbar = document.querySelector(".topbar");
  if (!topbar) return;

  if (!$("statusPill") && !topbar.querySelector("[data-status-pill]")) {
    const pill = document.createElement("p");
    pill.id = "statusPill";
    pill.className = "status-pill";
    pill.setAttribute("aria-live", "polite");
    const dot = document.createElement("span");
    dot.className = "status-dot";
    dot.setAttribute("aria-hidden", "true");
    const txt = document.createElement("span");
    txt.id = "statusText";
    pill.append(dot, txt);
    topbar.appendChild(pill);
  }

  if (!$("langSwitch") && !topbar.querySelector("[data-lang-switch]")) {
    const sw = document.createElement("div");
    sw.id = "langSwitch";
    sw.className = "lang-switch";
    sw.setAttribute("role", "group");
    sw.setAttribute("aria-label", "Language / ভাষা");
    const enBtn = document.createElement("button");
    enBtn.type = "button";
    enBtn.id = "langEn";
    enBtn.className = "lang-btn";
    enBtn.textContent = "EN";
    const bnBtn = document.createElement("button");
    bnBtn.type = "button";
    bnBtn.id = "langBn";
    bnBtn.className = "lang-btn";
    bnBtn.textContent = "বাংলা";
    sw.append(enBtn, bnBtn);
    topbar.appendChild(sw);
  }
  const langEn = $("langEn");
  if (langEn && !langEn.dataset.wired) {
    langEn.dataset.wired = "1";
    langEn.addEventListener("click", () => setLang("en"));
  }
  const langBn = $("langBn");
  if (langBn && !langBn.dataset.wired) {
    langBn.dataset.wired = "1";
    langBn.addEventListener("click", () => setLang("bn"));
  }
  $$("[data-lang]").forEach((b) => {
    if (b.dataset.wired) return;
    b.dataset.wired = "1";
    b.addEventListener("click", () => setLang(b.getAttribute("data-lang")));
  });

  if (!$("themeToggle") && !topbar.querySelector("[data-theme-toggle]")) {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.id = "themeToggle";
    btn.className = "icon-btn";
    btn.addEventListener("click", toggleTheme);
    topbar.appendChild(btn);
  } else {
    const existing = $("themeToggle") || topbar.querySelector("[data-theme-toggle]");
    if (existing && !existing.dataset.wired) {
      existing.dataset.wired = "1";
      existing.addEventListener("click", toggleTheme);
    }
  }
}

function setLang(next) {
  if (next !== "en" && next !== "bn") return;
  lang = next;
  try { window.localStorage.setItem("nv-lang", lang); } catch { /* ignore */ }
  applyLang();
}

/* ------------------------------------------------------------------ */
/* Extras this file adds to W5's markup (JS-owned only).              */
/* ------------------------------------------------------------------ */
function ensureConnectExtras() {
  const connectBtn = $("connectBtn");
  if (connectBtn && !$("checkAgainBtn")) {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.id = "checkAgainBtn";
    btn.className = "btn btn-ghost";
    btn.addEventListener("click", checkSession);
    connectBtn.insertAdjacentElement("afterend", btn);
  }
}

function ensureDashboardExtras() {
  const grid = $("mediaGrid");
  if (grid && !$("mediaLoadMore")) {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.id = "mediaLoadMore";
    btn.className = "btn btn-ghost";
    btn.hidden = true;
    btn.addEventListener("click", loadMoreMedia);
    grid.insertAdjacentElement("afterend", btn);
    const note = document.createElement("p");
    note.id = "mediaMoreNote";
    note.className = "muted small center";
    note.hidden = true;
    btn.insertAdjacentElement("afterend", note);
  }
  const retry = $("mediaRetryBtn");
  if (retry && !retry.dataset.wired) {
    retry.dataset.wired = "1";
    retry.addEventListener("click", () => {
      if (mediaBannerAction === "connect") showConnect(t("posts.errAuth"));
      else if (mediaBannerAction === "boot") loadDashboard();
      else loadMediaOnly();
    });
  }
}

function ensureErrorExtras() {
  const view = $("view-error");
  if (!view) return;
  const ghost = view.querySelector("a.btn-ghost");
  if (ghost) {
    ghost.id = "connectAgainBtn";
    if (!ghost.dataset.wired) {
      ghost.dataset.wired = "1";
      ghost.addEventListener("click", (e) => {
        e.preventDefault();
        showConnect(pendingConnectNote);
      });
    }
  }
  const retry = $("retryBtn");
  if (retry && !retry.dataset.wired) {
    retry.dataset.wired = "1";
    retry.addEventListener("click", () => {
      if (typeof errorRetry === "function") errorRetry();
      else checkSession();
    });
  }
}

/* ------------------------------------------------------------------ */
/* applyLang — drives every [data-i18n] node, then re-applies the    */
/* dynamic strings (status, counts, error, banner, engagement) so   */
/* a language switch never shows stale or bilingual text.           */
/* ------------------------------------------------------------------ */
function applyLang() {
  document.documentElement.lang = lang === "bn" ? "bn" : "en";

  $$("[data-i18n]").forEach((el) => {
    const key = el.getAttribute("data-i18n");
    if (STRINGS.en[key] !== undefined) setText(el, t(key));
  });
  $$("[data-i18n-aria-label]").forEach((el) => {
    const key = el.getAttribute("data-i18n-aria-label");
    if (STRINGS.en[key] !== undefined) el.setAttribute("aria-label", t(key));
  });

  /* B9: input placeholders (B3 uses data-i18n-ph for its template/draft fields). */
  $$("[data-i18n-ph]").forEach((el) => {
    const key = el.getAttribute("data-i18n-ph");
    if (STRINGS.en[key] !== undefined) el.setAttribute("placeholder", t(key));
  });

  /* Language switch state (W5's .is-active class + aria-pressed). */
  const langEn = $("langEn");
  const langBn = $("langBn");
  if (langEn) {
    langEn.classList.toggle("is-active", lang === "en");
    langEn.setAttribute("aria-pressed", lang === "en" ? "true" : "false");
  }
  if (langBn) {
    langBn.classList.toggle("is-active", lang === "bn");
    langBn.setAttribute("aria-pressed", lang === "bn" ? "true" : "false");
  }
  $$("[data-lang]").forEach((b) => {
    b.setAttribute("aria-pressed", b.getAttribute("data-lang") === lang ? "true" : "false");
  });
  applyTheme();

  /* Connect view extras. */
  setText($("checkAgainBtn"), t("connect.checkAgain"));

  /* Dashboard dynamic bits. */
  setText($("mediaLoadMore"), t("posts.loadMore"));
  if ($("mediaCount") && lastMediaItems.length) {
    setText($("mediaCount"), t("posts.count", { n: lastMediaItems.length }));
  }
  updateLoadMore();
  const sync = $("lastSync");
  if (sync && !sync.hidden) {
    setText(sync, t("profile.lastSync", { date: new Date().toLocaleString(lang === "bn" ? "bn-IN" : "en-IN") }));
  }
  const notice = $("dashboardNotice");
  if (notice && !notice.hidden) {
    /* W4 audit-fix (bug 3): re-apply the banner message in the new
       language too. mediaBannerKey remembers which message was
       shown (F-perf adds "profile.errRefresh"); without it the
       banner would fall back to the generic load error. */
    setText($("dashboardNoticeText"), mediaBannerKey ? t(mediaBannerKey) : t(mediaBannerAction === "connect" ? "posts.errAuth" : "posts.errLoad"));
    setText($("mediaRetryBtn"), t(mediaBannerAction === "connect" ? "common.connectAgain" : "common.tryAgain"));
  }

  /* Error view: re-apply the stored friendly message + technical line. */
  if (lastError) {
    setText(errorBodyEl(), lastError.message);
    setText($("errorText"), lastError.technical || "");
    const details = errorDetailsEl();
    if (details) details.hidden = !lastError.technical;
  }

  if (lastMediaItems.length) renderMedia(lastMediaItems);

  /* B9 integration — re-render each mounted section after a language
     switch. Render-only calls (no fetch): dashboard (cached data),
     comments, trends, automation (local state), Muse (state), live scan
     (state). History re-renders itself via its <html lang>
     MutationObserver, so it needs no call here. Content + planner have
     no render-only path — their refresh() re-fetches /api/media — so
     they re-render only when the Content tab is mounted AND visible. */
  try {
    if (window.NextViralDashboard && typeof window.NextViralDashboard.reapplyDashboardLang === "function") window.NextViralDashboard.reapplyDashboardLang();
    if (nvMounted.comments && typeof window.renderComments === "function") window.renderComments();
    if (nvMounted.trends && window.TrendsSection && typeof window.TrendsSection.applyTrendsLang === "function") window.TrendsSection.applyTrendsLang();
    if (typeof window.refreshAutomation === "function") window.refreshAutomation();
    if (typeof window.renderMuse === "function") window.renderMuse();
    if (typeof window.refreshLiveScan === "function") window.refreshLiveScan();
    if (nvMounted.content && $("nv-panel-content") && !$("nv-panel-content").hidden) {
      if (window.NextViralContent && typeof window.NextViralContent.refreshContent === "function") window.NextViralContent.refreshContent();
      if (window.NextViralPlanner && typeof window.NextViralPlanner.refreshPlanner === "function") window.NextViralPlanner.refreshPlanner();
    }
  } catch (e) { /* a section failing to re-render must never break the language switch */ }

  /* Status pill (needs current state, not just strings). */
  setStatus(statusState.state, statusState.username);
}

/* ------------------------------------------------------------------ */
/* Boot                                                                */
/* ------------------------------------------------------------------ */
ensureHeaderControls();
ensureConnectExtras();
ensureDashboardExtras();
ensureErrorExtras();
applyLang();

const refreshBtn = $("refreshBtn");
if (refreshBtn) refreshBtn.addEventListener("click", loadDashboard);

/* Fresh per-visitor state for every connect attempt: each visitor
   starts their own OAuth flow, and the session cookie after login
   ties that browser to their own account only. */
/* Framed Connect routing: this site is loaded inside the Space's
   frame. Meta's login dialog refuses framing, so navigating the frame
   itself to the login URL gets stuck. Top-level navigation keeps the
   session cookie in the same webview cookie jar the Space's frame
   uses, so returning to the Space shows Connected. window.open would
   land the cookie in a different jar (the system browser) and leave
   the Space logged out. The shell's "Open website" button stays the
   main login path; this only fixes the in-frame Connect button. */
function isFramed() {
  try {
    return window.self !== window.top;
  } catch (e) {
    return true;
  }
}

function openLogin(url) {
  if (isFramed()) {
    try {
      window.top.location.href = url;
      return;
    } catch (e) {
      /* Sandboxed frame without top-navigation: fall back to a new tab. */
    }
    window.open(url, "_blank");
    return;
  }
  window.location.href = url;
}

function wireLoginButton(btn) {
  if (!btn || btn.dataset.wired) return;
  btn.dataset.wired = "1";
  btn.href = loginUrl();
  btn.addEventListener("click", (e) => {
    e.preventDefault();
    openLogin(loginUrl());
  });
}

/* Disconnect.
   CONNECTION POINT — logout endpoint (live since 2026-11-26):
   POST /auth/logout first; if the Worker answers 404 (path not
   shipped yet), fall back to /api/disconnect. On success the session
   is re-checked — the connect view shows only when /api/session
   really reports not-connected, never a faked "disconnected" state. */
const LOGOUT_URLS = [API_BASE + "/auth/logout", API_BASE + "/api/disconnect"];

async function callLogout() {
  let lastStatus = 0;
  for (const url of LOGOUT_URLS) {
    let res;
    try {
      res = await fetch(url, { method: "POST", credentials: "include" });
    } catch (e) {
      return { ok: false, status: 0 };
    }
    if (res.ok) return { ok: true };
    lastStatus = res.status;
    if (res.status !== 404) return { ok: false, status: res.status };
    /* 404: this logout path doesn't exist yet — try the next one. */
  }
  return { ok: false, status: lastStatus || 404 };
}

async function doDisconnect(btn) {
  if (!btn) return;
  btn.disabled = true;
  setStatus("checking");
  try {
    const out = await callLogout();
    if (!out.ok) {
      return showError({
        message: out.status === 404 ? t("disconnect.notAvailable") : t("disconnect.failed"),
        technical: "POST /auth/logout or /api/disconnect → HTTP " + (out.status || "network error"),
        retry: () => doDisconnect(btn),
        connectAgain: false,
      });
    }
    /* Verify the session is really gone before showing the connect view. */
    const s = await fetchJson("/api/session");
    if (s.res.ok && s.data && s.data.connected) {
      return showError({
        message: t("disconnect.stillConnected"),
        technical: "POST /auth/logout → 200, but /api/session still reports connected",
        retry: () => doDisconnect(btn),
        connectAgain: false,
      });
    }
    lastMediaItems = [];
    lastMediaPaging = null;
    showConnect(t("disconnect.done"));
  } finally {
    btn.disabled = false;
  }
}

function wireDisconnectButton(btn) {
  if (!btn || btn.dataset.wired) return;
  btn.dataset.wired = "1";
  btn.addEventListener("click", () => {
    doDisconnect(btn);
  });
}
wireLoginButton($("connectBtn"));
wireLoginButton($("headerConnectBtn"));
/* Note: the error view's "Connect Instagram again" link is NOT wired
   here — ensureErrorExtras() already wires it to showConnect() (with
   the pending note), per the W3 F8/F9 rule: it shows the connect view,
   it does not jump straight to Meta. The connect view's own button
   (connectBtn, wired above) does the framed-safe login navigation. */
wireDisconnectButton($("disconnectBtn"));

checkSession();

/* ==================================================================
   B9 integration — B1-dashboard (section.js, inlined verbatim; logic unchanged)
   ================================================================== */
/* ==================================================================
   B1 — Dashboard / Overview + tab shell (Next Viral public site)
   Fragment — the integrator pastes section.html into #view-dashboard,
   merges i18n.json (dash.*) into app.js STRINGS, and loads this file
   after app.js. This file never edits index.html / app.js / styles.css
   and never deploys anything.

   CONTRACT (for the integrator + other section builders)
   - window.NextViralDashboard.mountDashboard(rootEl)
       rootEl = the Overview panel (#nv-panel-overview). Wires the
       dashboard, fetches live data, renders, starts the timers.
   - window.NextViralDashboard.refreshDashboard()
       Re-fetch + re-render. Returns a Promise.
   - window.NextViralDashboard.reapplyDashboardLang()
       Re-render cached data after a language switch (call from
       app.js applyLang()).
   - window.NextViralDashboard.mountTabShell(shellEl)
       Wires the 7 tabs. Each tab panel is a mount point:
       data-section-mount="<key>".
   - window.NextViralSections.<tabKey> = { mount(rootEl), refresh() }
       Other builders register here; the shell lazy-mounts a section
       on first open and refreshAllSections() calls every refresh().
   - window.NextViralDashboard.refreshAllSections()
       Calls refresh() of every registered section (dashboard first).
   - window.NextViralDashboard.showTab(key)

   DATA — only existing Worker endpoints + client-side maths
   (A3 map; A4 Space logic). GET /api/snapshots is live in the Worker
   (B1-NYA, 2026-11-26), so snapshot history is read from it; while
   no snapshots exist yet for the account, history views honestly say
   "Not yet synced" (xjitroy has 0 snapshot rows until the snapshot
   NOT NULL fix lands — never a guessed number):
   follower trend over time, weekly follower growth, profile-visit →
   follow conversion, daily-snapshot history, alerts.
   - GET /api/profile            → followers/following/media now
   - GET /api/insights           → views, reach, profile_views,
       likes, comments, shares, saves (period=day, metric_type=
       time_series, last 30 days + previous 30 days for deltas)
   - GET /api/insights?metric=follows_and_unfollows
                                 → follows / unfollows, counts only
   - GET /api/dashboard → Instagram's own dashboard metrics
       (views, reach, accounts_engaged, total_interactions,
       profile_views, profile_links_taps, follows_and_unfollows,
       replies — Track C)
   - GET /api/demographics?breakdown=age&timeframe=last_30_days
       → follower / reached / engaged demographics + online
       followers (Track C; the old ?metric=...&period=day calls 502'd)
   - GET /api/media?limit=25     → Top 5 / Rising 5 base list
   Each verify call is made separately so a rejection never breaks
   the main dashboard, and a rejection is shown as "Not yet
   available", never invented.
   Per-media insights (/api/insights?media_id=) are NOT documented
   in the A3 audit of worker.js, so this file PROBES them at runtime:
   it fetches two different media ids and compares the answers — if
   they are identical the Worker is returning account-level data and
   per-media insights are treated as unavailable (Top 5 then ranks
   by likes + comments with an honest label; Rising 5 stays
   "Not yet available"). No number is ever guessed.

   MATH (A4): ER = interactions/reach × 100 (1 decimal), falling back
   to interactions/followers when reach is missing; interactions =
   likes+comments+shares+saves (strict — a missing part makes the
   total null, never a partial sum). Growth % = (now − before)/before
   × 100 (1 decimal; before ≤ 0 → null). avgDailyChange =
   periodChange / elapsedDays. views/day = views / max(1, days since
   post). Data missing → "—", never 0 or 0%.

   REFRESH (user, 15:04 IST): auto-refresh every 5 minutes
   (refreshDashboard) + background refresh every 30 minutes
   (refreshAllSections — every registered section). "Last updated"
   (IST, Asia/Kolkata) is shown after every refresh.

   CHARTS (user, 15:04 IST): pure inline SVG, no library. Rules:
   CartesianGrid (grid lines), growth/views as an area fill,
   reach as a dashed line, engagement as bars. Only real daily
   series from /api/insights — never invented points.
   ================================================================== */

(function () {
  "use strict";

  /* ---------------- shared helpers (app.js first, fallback local) -- */
  var API_BASE = "https://next-viral-api.next-viral.workers.dev";
  var SVG_NS = "http://www.w3.org/2000/svg";

  /* EN fallback strings — used only when app.js t() is not loaded.
     Canonical strings (EN + BN) live in i18n.json; the integrator
     merges them into app.js STRINGS so t("dash.*") works. */
  var DASH_FALLBACK_EN = {
    "dash.b2n.discoveryRate": "Profile views per follower (30 days)",
    "dash.b2n.engaged": "Accounts engaged (30 days)",
    "dash.b2n.engagedNA": "Not yet available — Instagram did not return this metric for this account.",
    "dash.b2n.mileDays": "Est. days at current rate",
    "dash.b2n.mileNext": "Next milestone",
    "dash.b2n.mileNote": "Estimate only, not a guarantee — the rate can change any day.",
    "dash.b2n.mileRemaining": "Followers to go",
    "dash.b2n.notSynced": "Not yet synced — needs at least 2 snapshots.",
    "dash.b2n.perDay": "per day",
    "dash.b2n.reachPerFollower": "Reach per follower (30 days)",
    "dash.b2n.reachTitle": "Reach & discovery",
    "dash.b2n.totalInteractions": "Total interactions (30 days)",
    "dash.b2n.vel30": "Last 30 days / day",
    "dash.b2n.vel7": "Last 7 days / day",
    "dash.b2n.velAccel": "Change vs previous 30 days",
    "dash.b2n.velAll": "All time / day",
    "dash.b2n.velocityNote": "Followers per day from your snapshot history. A rate needs at least 2 snapshots.",
    "dash.b2n.velocityTitle": "Growth velocity",
    "dash.common.notAvailable": "Not yet available",
    "dash.common.noData": "No data yet",
    "dash.lastUpdated": "Last updated: {date}",
    "dash.refreshFailed": "Refresh failed — showing the last loaded numbers.",
    "dash.sessionExpired": "Your Instagram session expired — please connect again.",
    "dash.updating": "Updating…",
    "dash.charts.notEnoughData": "Not enough daily data to draw this graph yet.",
    "dash.top.byEr": "Ranked by engagement rate",
    "dash.top.byLikesNote": "Ranked by likes + comments — per-post reach isn't available yet, so engagement rate per post can't be calculated.",
    "dash.top.fromRecent": "From the {n} most recent posts",
    "dash.top.erLabel": "ER",
    "dash.top.views": "views",
    "dash.top.viewsPerDay": "views/day",
    "dash.top.likes": "likes",
    "dash.top.comments": "comments",
    "dash.top.empty": "No posts with engagement data yet.",
    "dash.rising.byViewsDay": "Ranked by views per day",
    "dash.rising.notAvailableNote": "Needs views per post, which the Worker doesn't return yet.",
    "dash.common.reasonMediaInsights": "Per-post insights aren't available for these posts yet — they appear after the next 30-minute sync.",
    "dash.common.reasonMetric": "Instagram didn't return this metric for this account.",
    "dash.mix.reel": "Reels",
    "dash.mix.image": "Photos",
    "dash.mix.carousel": "Carousels",
    "dash.mix.postsCount": "{n} posts"
  };

  function nvT(key, vars) {
    var s;
    try {
      if (typeof t === "function") s = t(key, vars);
    } catch (e) { /* fall through to the local fallback */ }
    if (typeof s !== "string" || s === key) s = DASH_FALLBACK_EN[key] || key;
    if (vars) {
      for (var k in vars) s = s.replace("{" + k + "}", String(vars[k]));
    }
    return s;
  }

  function nvFmt(n) {
    try {
      if (typeof fmt === "function") return fmt(n);
    } catch (e) { /* local fallback */ }
    return typeof n === "number" ? n.toLocaleString("en-US") : "—";
  }

  function nvFetchJson(path, opts) {
    if (typeof fetchJson === "function") return fetchJson(path, opts);
    var ctrl = new AbortController();
    var timer = setTimeout(function () { ctrl.abort(); }, 30000);
    return fetch(API_BASE + path, Object.assign(
      { credentials: "include", signal: ctrl.signal }, opts || {}))
      .then(function (res) {
        return res.json().catch(function () { return {}; })
          .then(function (data) { return { res: res, data: data }; });
      })
      .finally(function () { clearTimeout(timer); });
  }

  function $(id, root) { return root ? root.querySelector("#" + id) : document.getElementById(id); }
  function setText(node, text) { if (node) node.textContent = text; }
  function round1(n) { return Math.round(n * 10) / 10; }
  function round2(n) { return Math.round(n * 100) / 100; }
  function isNum(n) { return typeof n === "number" && isFinite(n); }

  /* ---------------- IST dates (A4: all dates are IST calendar days) - */
  function istDateString(d) {
    try {
      return new Intl.DateTimeFormat("en-CA", {
        timeZone: "Asia/Kolkata", year: "numeric", month: "2-digit", day: "2-digit"
      }).format(d);
    } catch (e) {
      return d.toISOString().slice(0, 10);
    }
  }
  function istDateTimeString(d) {
    try {
      return new Intl.DateTimeFormat("en-GB", {
        timeZone: "Asia/Kolkata", day: "2-digit", month: "short",
        hour: "2-digit", minute: "2-digit", hour12: false
      }).format(d);
    } catch (e) {
      return d.toLocaleString();
    }
  }
  function addDays(d, n) { var c = new Date(d.getTime()); c.setDate(c.getDate() + n); return c; }
  function daysBetween(a, b) {
    return Math.round((new Date(b + "T00:00:00+05:30") - new Date(a + "T00:00:00+05:30")) / 86400000);
  }
  function shortDay(isoDate) {
    var parts = isoDate.split("-");
    return parts.length === 3 ? parts[2] + "/" + parts[1] : isoDate;
  }

  /* ---------------- state ------------------------------------------ */
  var AUTO_REFRESH_MS = 5 * 60 * 1000;        /* 5 minutes (15:04) */
  var BACKGROUND_REFRESH_MS = 30 * 60 * 1000; /* 30 minutes (15:04/15:05) */
  var PER_MEDIA_FETCH_MAX = 12;               /* rate-limit safe batch */

  var state = {
    mounted: false,
    root: null,
    refreshing: false,
    lastRefreshAt: 0,
    lastUpdatedAt: null,
    lastData: null,          /* cached payload for language re-apply */
    perMediaSupported: null, /* null = unprobed, true/false = probed */
    autoTimer: null,
    bgTimer: null,
    timersStarted: false
  };

  /* ---------------- insights parsing ------------------------------- */
  /* Graph shape: { ok, insights: [{ name, period,
     values: [{ value, end_time }] }] }. With metric_type=time_series
     + period=day there is one value per day; end_time is the day. */
  function seriesFor(data, name) {
    var out = [];
    if (!data || !Array.isArray(data.insights)) return out;
    for (var i = 0; i < data.insights.length; i++) {
      var item = data.insights[i];
      if (!item || item.name !== name || !Array.isArray(item.values)) continue;
      for (var j = 0; j < item.values.length; j++) {
        var v = item.values[j];
        if (!v || !v.end_time) continue;
        out.push({ date: String(v.end_time).slice(0, 10), value: v.value });
      }
    }
    out.sort(function (a, b) { return a.date < b.date ? -1 : 1; });
    return out;
  }
  function numericSeries(data, name) {
    return seriesFor(data, name).map(function (p) {
      return { date: p.date, value: isNum(p.value) ? p.value : null };
    });
  }
  function sumNumeric(series) {
    var total = 0, seen = false;
    for (var i = 0; i < series.length; i++) {
      if (isNum(series[i].value)) { total += series[i].value; seen = true; }
    }
    return seen ? total : null;
  }
  function avgNumeric(series) {
    var total = 0, n = 0;
    for (var i = 0; i < series.length; i++) {
      if (isNum(series[i].value)) { total += series[i].value; n++; }
    }
    return n > 0 ? total / n : null;
  }
  function bestDay(series) {
    var best = null;
    for (var i = 0; i < series.length; i++) {
      if (isNum(series[i].value) && (!best || series[i].value > best.value)) best = series[i];
    }
    return best;
  }
  function windowSum(series, daysBack, days) {
    /* Sum of the `days` daily values ending `daysBack` days ago:
       daysBack 0 = most recent `days` days. */
    if (!series.length) return null;
    var last = series[series.length - 1].date;
    var end = addDays(new Date(last + "T00:00:00+05:30"), -daysBack);
    var start = addDays(end, -(days - 1));
    var s = istDateString(start), e = istDateString(end);
    var total = 0, seen = false;
    for (var i = 0; i < series.length; i++) {
      if (series[i].date >= s && series[i].date <= e && isNum(series[i].value)) {
        total += series[i].value; seen = true;
      }
    }
    return seen ? total : null;
  }
  function pctChange(now, before) {
    if (!isNum(now) || !isNum(before) || before <= 0) return null;
    return round1((now - before) / before * 100);
  }
  function fmtPct(p) {
    if (!isNum(p)) return "—";
    return (p > 0 ? "+" : "") + p.toLocaleString("en-US") + "%";
  }

  /* Strict engagement total (A4 §0): all four parts must be present. */
  function strictInteractions(likes, comments, shares, saves) {
    if (!isNum(likes) || !isNum(comments) || !isNum(shares) || !isNum(saves)) return null;
    return likes + comments + shares + saves;
  }
  function engagementRate(interactions, reach, followers) {
    if (!isNum(interactions)) return null;
    if (isNum(reach) && reach > 0) return round1(interactions / reach * 100);
    if (isNum(followers) && followers > 0) return round1(interactions / followers * 100);
    return null;
  }

  /* ---------------- per-media insights probe ----------------------- */
  /* A3 found no media_id handling in worker.js; A1 claims it exists.
     Probe with two different media ids: identical answers mean the
     Worker is returning account-level data, so per-media insights
     are treated as unavailable. Never label account data as a post's. */
  function fetchPerMediaInsights(mediaId) {
    return nvFetchJson("/api/insights?media_id=" + encodeURIComponent(mediaId) +
      "&metric=views,reach,likes,comments,shares,saves,total_interactions&period=lifetime")
      .then(function (r) { return r; })
      .catch(function () { return { res: null, data: null }; });
  }
  /* PV-pervideo: prefer media that actually have snapshot rows.
     The first two media may be brand-new (no D1 row yet, and Graph
     may also return nothing for them) while older posts have rows —
     so keep trying candidates in order (max 6) until two DIFFERENT
     per-media answers are found. Identical answers still mean
     account-level data, so they stay unsupported. The fast path is
     unchanged: the first two are still fetched in parallel. */
  function probePerMediaInsights(mediaIds) {
    if (state.perMediaSupported !== null) return Promise.resolve(state.perMediaSupported);
    if (!mediaIds || mediaIds.length < 2) {
      state.perMediaSupported = false;
      return Promise.resolve(false);
    }
    var candidates = mediaIds.slice(0, 6);
    var good = [];
    function isGood(r) {
      return r && r.res && r.res.ok && r.data && Array.isArray(r.data.insights) && r.data.insights.length > 0;
    }
    function twoDifferent() {
      for (var i = 0; i < good.length; i++) {
        for (var j = i + 1; j < good.length; j++) {
          if (JSON.stringify(good[i]) !== JSON.stringify(good[j])) return true;
        }
      }
      return false;
    }
    function finish() {
      state.perMediaSupported = twoDifferent();
      return state.perMediaSupported;
    }
    function tryNext(i) {
      if (twoDifferent() || i >= candidates.length) return Promise.resolve(finish());
      return fetchPerMediaInsights(candidates[i]).then(function (r) {
        if (isGood(r)) good.push(r.data.insights);
        return tryNext(i + 1);
      });
    }
    return Promise.all([
      fetchPerMediaInsights(candidates[0]),
      fetchPerMediaInsights(candidates[1])
    ]).then(function (rs) {
      rs.forEach(function (r) { if (isGood(r)) good.push(r.data.insights); });
      return tryNext(2);
    });
  }
  function perMediaTotals(data) {
    /* Returns { views, reach, likes, comments, shares, saves,
       interactions } or null when the shape is unusable. */
    if (!data || !Array.isArray(data.insights)) return null;
    var byName = {};
    data.insights.forEach(function (it) {
      if (it && it.name && Array.isArray(it.values) && it.values.length) {
        byName[it.name] = it.values[0].value;
      }
    });
    var interactions = isNum(byName.total_interactions) ? byName.total_interactions
      : strictInteractions(byName.likes, byName.comments, byName.shares, byName.saves);
    return {
      views: isNum(byName.views) ? byName.views : null,
      reach: isNum(byName.reach) ? byName.reach : null,
      likes: isNum(byName.likes) ? byName.likes : null,
      comments: isNum(byName.comments) ? byName.comments : null,
      shares: isNum(byName.shares) ? byName.shares : null,
      saves: isNum(byName.saves) ? byName.saves : null,
      interactions: interactions,
      /* Track C: Reels watch-time, milliseconds (live per-media
         path only; absent for feed posts and D1-cached rows). */
      avgWatchMs: isNum(byName.ig_reels_avg_watch_time) ? byName.ig_reels_avg_watch_time : null,
      totalWatchMs: isNum(byName.ig_reels_video_view_total_time) ? byName.ig_reels_video_view_total_time : null
    };
  }

  /* ---------------- demographics (best-effort parse) --------------- */
  /* follower_demographics / reached_audience_demographics return
     breakdown values. Only shapes we can read are rendered; anything
     else is "Not yet available" — never guessed. */
  function extractTopBreakdown(data, name, maxN) {
    if (!data || !Array.isArray(data.insights)) return null;
    var found = [];
    for (var i = 0; i < data.insights.length; i++) {
      var item = data.insights[i];
      if (!item || item.name !== name || !Array.isArray(item.values)) continue;
      for (var j = 0; j < item.values.length; j++) {
        var v = item.values[j] && item.values[j].value;
        if (!v) continue;
        if (Array.isArray(v.breakdowns)) {
          v.breakdowns.forEach(function (bd) {
            if (bd && Array.isArray(bd.results)) {
              bd.results.forEach(function (r) {
                if (r && isNum(r.value) && Array.isArray(r.dimension_values)) {
                  found.push({ label: r.dimension_values.join(" · "), value: r.value });
                }
              });
            }
          });
        } else if (typeof v === "object") {
          Object.keys(v).forEach(function (k) {
            if (isNum(v[k])) found.push({ label: k, value: v[k] });
          });
        }
      }
    }
    if (!found.length) return null;
    found.sort(function (a, b) { return b.value - a.value; });
    return found.slice(0, maxN || 5);
  }

  /* ---------------- data loading ----------------------------------- */
  function loadDashboardData() {
    var today = istDateString(new Date());
    var since30 = istDateString(addDays(new Date(), -29));
    var base = "/api/insights?period=day&metric_type=time_series&since=" + since30 + "&until=" + today;
    var prevSince = istDateString(addDays(new Date(), -59));
    var prevUntil = istDateString(addDays(new Date(), -30));
    var prevBase = "/api/insights?period=day&metric_type=time_series&since=" + prevSince + "&until=" + prevUntil;
    var mainMetrics = "views,reach,profile_views,likes,comments,shares,saves";
    return Promise.allSettled([
      nvFetchJson("/api/profile"),
      nvFetchJson(base + "&metric=" + mainMetrics),
      /* Previous 30 days: the comparison window for 30-day growth %
         (A4 §1.4 — current window vs the previous equal window). */
      nvFetchJson(prevBase + "&metric=views,reach"),
      /* Separate calls: a rejected verify-metric must never break
         the main dashboard (A1 "metric-verify" rule). */
      nvFetchJson(base + "&metric=follows_and_unfollows"),
      nvFetchJson(base + "&metric=profile_links_taps"),
      /* Track C: demographics need period=lifetime + timeframe +
         breakdown — the old ?metric=...&period=day calls 502'd.
         One call now returns all three audiences + online. */
      nvFetchJson("/api/demographics?breakdown=age&timeframe=last_30_days"),
      nvFetchJson("/api/media?limit=25"),
      /* B1-NYA: snapshot history (GET /api/snapshots, live in the
         Worker). A 404 / failure here never breaks the dashboard —
         the trend/conversion/snapshot cells fall back to
         "Not yet available", and 0 rows to "Not yet synced". */
      /* B2-NEW (coord): one snapshots fetch serves B1 (90d) and
         B2 (365d) — the 365-day series is a superset. Only the
         accounts_engaged probe is appended (rs[9]). */
      nvFetchJson("/api/snapshots?days=365&limit=365"),
      nvFetchJson(base + "&metric=accounts_engaged")
    ]).then(function (rs) {
      function val(r) {
        return r.status === "fulfilled" ? r.value : { res: null, data: null };
      }
      return {
        profile: val(rs[0]),
        insights: val(rs[1]),
        prevInsights: val(rs[2]),
        follows: val(rs[3]),
        taps: val(rs[4]),
        demo: val(rs[5]),
        media: val(rs[6]),
        snapshots: val(rs[8]),
        engaged: val(rs[9]),
        unauthorized: [rs[0], rs[1], rs[3]].some(function (r) {
          return r.status === "fulfilled" && r.value.res && r.value.res.status === 401;
        })
      };
    });
  }

  /* ---------------- rendering -------------------------------------- */
  function renderLastUpdated(root) {
    var el = $("dashLastUpdated", root);
    if (!el) return;
    if (!state.lastUpdatedAt) { setText(el, "—"); return; }
    setText(el, nvT("dash.lastUpdated", { date: istDateTimeString(state.lastUpdatedAt) }));
  }

  function renderError(root, message) {
    var el = $("dashRefreshError", root);
    if (!el) return;
    if (message) { setText(el, message); el.hidden = false; }
    else { el.hidden = true; }
  }

  /* ---- B1-NYA snapshot helpers ----
     GET /api/snapshots?days=365 returns { data: [{ snapshot_date,
     followers, profile_views, ... }] } (profile_visits is exposed as
     profile_views). Empty list + message "not_yet_synced" while the
     account has no snapshots yet. */
  function snapOrdinal(key) {
    if (typeof key !== "string") return null;
    var m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(key);
    if (!m) return null;
    return Math.round(Date.UTC(+m[1], +m[2] - 1, +m[3]) / 86400000);
  }
  function snapshotRows(snap) {
    var empty = { status: "not_available", rows: [], lastOrd: null, bestDay: null, bestDelta: null };
    if (!snap || !snap.res) return empty;
    if (snap.res.status === 404 || !snap.res.ok) return empty;
    var list = (snap.data && Array.isArray(snap.data.data)) ? snap.data.data : null;
    if (list === null) return empty;
    var rows = [];
    list.forEach(function (r) {
      if (!r) return;
      var ord = snapOrdinal(r.snapshot_date || r.date);
      var f = (typeof r.followers === "number") ? r.followers : null;
      if (ord === null || f === null) return;
      var pv = (typeof r.profile_views === "number") ? r.profile_views
        : (typeof r.profile_visits === "number") ? r.profile_visits : null;
      rows.push({ date: r.snapshot_date || r.date, ord: ord, followers: f, profileViews: pv });
    });
    rows.sort(function (a, b) { return a.ord - b.ord; });
    if (!rows.length) return { status: "not_synced", rows: [], lastOrd: null, bestDay: null, bestDelta: null };
    var bestDay = null, bestDelta = null;
    for (var i = 1; i < rows.length; i++) {
      var dl = rows[i].followers - rows[i - 1].followers;
      if (bestDelta === null || dl > bestDelta) { bestDelta = dl; bestDay = rows[i].date; }
    }
    return { status: "ready", rows: rows, lastOrd: rows[rows.length - 1].ord, bestDay: bestDay, bestDelta: bestDelta };
  }
  function sumSnapViews(rows) {
    var s = null;
    rows.forEach(function (r) {
      if (typeof r.profileViews === "number") s = (s === null ? 0 : s) + r.profileViews;
    });
    return s;
  }
  function signedNum(n) {
    if (n === null || n === undefined || !isNum(n)) return "—";
    return (n > 0 ? "+" : "") + nvFmt(n);
  }

  /* B2-NEW — growth velocity, milestones, reach & discovery.
     Sources: GET /api/snapshots (velocity/milestone) + the 30-day
     account insights already loaded by loadDashboardData (reach,
     profile views, interactions) + a best-effort accounts_engaged
     probe (same endpoint, separate call so a rejected metric never
     breaks the dashboard). Rates are estimates, never a guarantee. */
  function b2nSnapRows(d) {
    var raw = null;
    if (d && d.snapshots && d.snapshots.res && d.snapshots.res.ok && d.snapshots.data) {
      raw = d.snapshots.data.data || d.snapshots.data.snapshots || null;
    }
    if (!Array.isArray(raw)) return null;
    var seen = {};
    var rows = [];
    raw.forEach(function (r) {
      if (!r || typeof r.snapshot_date !== "string") return;
      if (seen[r.snapshot_date]) return;
      seen[r.snapshot_date] = true;
      rows.push({
        date: r.snapshot_date,
        followers: (typeof r.followers === "number") ? r.followers : null
      });
    });
    rows.sort(function (a, b) { return a.date < b.date ? -1 : (a.date > b.date ? 1 : 0); });
    return rows;
  }
  function b2nDaySpan(a, b) {
    var pa = String(a).split("-"), pb = String(b).split("-");
    var ta = Date.UTC(+pa[0], +pa[1] - 1, +pa[2]);
    var tb = Date.UTC(+pb[0], +pb[1] - 1, +pb[2]);
    if (isNaN(ta) || isNaN(tb)) return null;
    return Math.round((tb - ta) / 86400000);
  }
  /* Followers/day over the last `days` days ending at rows[lastIdx]:
     first row inside the window vs last row. Null when fewer than 2
     rows fall inside the window. */
  function b2nRateInWindow(rows, lastIdx, days) {
    var last = rows[lastIdx];
    var first = null;
    for (var i = lastIdx; i >= 0; i--) {
      var span = b2nDaySpan(rows[i].date, last.date);
      if (span === null || span > days) break;
      first = rows[i];
    }
    if (!first || first === last) return null;
    var spanDays = b2nDaySpan(first.date, last.date);
    if (spanDays === null || spanDays < 1) return null;
    if (first.followers === null || last.followers === null) return null;
    return (last.followers - first.followers) / spanDays;
  }
  function b2nRateTxt(v) {
    if (v === null || typeof v !== "number" || !isFinite(v)) return "\u2014";
    return (v > 0 ? "+" : "") + (Math.round(v * 10) / 10).toLocaleString("en-US") +
      " " + nvT("dash.b2n.perDay");
  }
  function b2nRenderVelocity(root, d, followers) {
    var rows = b2nSnapRows(d);
    var ok = rows && rows.length >= 2;
    var lastIdx = ok ? rows.length - 1 : 0;
    var v7 = ok ? b2nRateInWindow(rows, lastIdx, 7) : null;
    var v30 = ok ? b2nRateInWindow(rows, lastIdx, 30) : null;
    var vAll = null;
    if (ok) {
      var span = b2nDaySpan(rows[0].date, rows[lastIdx].date);
      if (span !== null && span >= 1 && rows[0].followers !== null &&
          rows[lastIdx].followers !== null) {
        vAll = (rows[lastIdx].followers - rows[0].followers) / span;
      }
    }
    var accel = null;
    if (ok && v30 !== null) {
      var cut = null;
      for (var i = lastIdx; i >= 0; i--) {
        var s = b2nDaySpan(rows[i].date, rows[lastIdx].date);
        if (s !== null && s >= 30) { cut = i; break; }
      }
      if (cut !== null && cut > 0) {
        var prior = b2nRateInWindow(rows, cut, 30);
        if (prior !== null) accel = v30 - prior;
      }
    }
    setText($("dashVel7", root), b2nRateTxt(v7));
    setText($("dashVel30", root), b2nRateTxt(v30));
    setText($("dashVelAll", root), b2nRateTxt(vAll));
    setText($("dashVelAccel", root), b2nRateTxt(accel));
    var mileNext = null, mileRem = null, mileDays = null;
    if (typeof followers === "number" && followers > 0) {
      var step = followers < 5000 ? 500 : 1000;
      mileNext = (Math.floor(followers / step) + 1) * step;
      mileRem = mileNext - followers;
      if (v30 !== null && v30 > 0) mileDays = Math.ceil(mileRem / v30);
    }
    setText($("dashMileNext", root), mileNext === null ? "\u2014" : nvFmt(mileNext));
    setText($("dashMileRemaining", root), mileRem === null ? "\u2014" : nvFmt(mileRem));
    setText($("dashMileDays", root), mileDays === null ? "\u2014" : nvFmt(mileDays));
    var st = $("dashVelState", root);
    if (st) {
      if (!ok) { setText(st, nvT("dash.b2n.notSynced")); st.hidden = false; }
      else st.hidden = true;
    }
  }
  function b2nRenderReach(root, d, followers, totalReach, totalProfileViews, totalEngagement) {
    var rpf = (typeof totalReach === "number" && typeof followers === "number" && followers > 0)
      ? totalReach / followers : null;
    var disc = (typeof totalProfileViews === "number" && typeof followers === "number" && followers > 0)
      ? totalProfileViews / followers : null;
    setText($("dashRpfReach", root), rpf === null ? "\u2014" : (Math.round(rpf * 100) / 100).toLocaleString("en-US"));
    setText($("dashDiscRate", root), disc === null ? "\u2014" : (Math.round(disc * 100) / 100).toLocaleString("en-US"));
    setText($("dashTotalInter", root), nvFmt(totalEngagement));
    var engagedTotal = null;
    if (d && d.engaged && d.engaged.res && d.engaged.res.ok && d.engaged.data) {
      engagedTotal = sumNumeric(numericSeries(d.engaged.data, "accounts_engaged"));
    }
    setText($("dashEngaged", root), engagedTotal === null ? "\u2014" : nvFmt(engagedTotal));
    var st = $("dashReachState", root);
    if (st) {
      if (engagedTotal === null) { setText(st, nvT("dash.b2n.engagedNA")); st.hidden = false; }
      else st.hidden = true;
    }
  }

  function renderDashboard(root, d) {
    var followers = null;
    if (d.profile.res && d.profile.res.ok && d.profile.data) {
      var p = d.profile.data.profile || d.profile.data;
      if (isNum(p.followers_count)) followers = p.followers_count;
    }

    var ins = (d.insights.res && d.insights.res.ok) ? d.insights.data : null;
    var views = numericSeries(ins, "views");
    var reach = numericSeries(ins, "reach");
    var profileViews = numericSeries(ins, "profile_views");
    var likes = numericSeries(ins, "likes");
    var comments = numericSeries(ins, "comments");
    var shares = numericSeries(ins, "shares");
    var saves = numericSeries(ins, "saves");

    /* Daily engagement series (strict per day). */
    var engagement = [];
    var byDate = {};
    [likes, comments, shares, saves].forEach(function (s) {
      s.forEach(function (pt) {
        byDate[pt.date] = byDate[pt.date] || {};
      });
    });
    likes.forEach(function (pt) { byDate[pt.date].likes = pt.value; });
    comments.forEach(function (pt) { byDate[pt.date].comments = pt.value; });
    shares.forEach(function (pt) { byDate[pt.date].shares = pt.value; });
    saves.forEach(function (pt) { byDate[pt.date].saves = pt.value; });
    Object.keys(byDate).sort().forEach(function (date) {
      var b = byDate[date];
      engagement.push({ date: date, value: strictInteractions(b.likes, b.comments, b.shares, b.saves) });
    });

    var totalViews = sumNumeric(views);
    var totalReach = sumNumeric(reach);
    var totalProfileViews = sumNumeric(profileViews);
    var totalEngagement = sumNumeric(engagement);
    var er = engagementRate(totalEngagement, totalReach, followers);

    /* Daily numbers */
    setText($("dashDailyViews", root), nvFmt(totalViews));
    setText($("dashDailyReach", root), nvFmt(totalReach));
    setText($("dashDailyProfileViews", root), nvFmt(totalProfileViews));
    setText($("dashDailyEngagement", root), nvFmt(totalEngagement));
    setText($("dashDailyEr", root), isNum(er) ? er.toLocaleString("en-US") + "%" : "—");
    var avgViews = avgNumeric(views), avgReach = avgNumeric(reach);
    setText($("dashDailyAvgViews", root), isNum(avgViews) ? nvFmt(round1(avgViews)) : "—");
    setText($("dashDailyAvgReach", root), isNum(avgReach) ? nvFmt(round1(avgReach)) : "—");
    var best = bestDay(views);
    setText($("dashDailyBestDay", root), best ? shortDay(best.date) + " · " + nvFmt(best.value) : "—");

    /* Weekly growth: last 7 days vs the 7 days before (same series). */
    var wViews = windowSum(views, 0, 7), wViewsPrev = windowSum(views, 7, 7);
    var wReach = windowSum(reach, 0, 7), wReachPrev = windowSum(reach, 7, 7);
    setText($("dashWeeklyViews", root), nvFmt(wViews));
    setText($("dashWeeklyViewsChange", root), fmtPct(pctChange(wViews, wViewsPrev)));
    setText($("dashWeeklyReach", root), nvFmt(wReach));
    setText($("dashWeeklyReachChange", root), fmtPct(pctChange(wReach, wReachPrev)));
    var elapsed = 7;
    setText($("dashWeeklyAvgDaily", root),
      isNum(wViews) && isNum(wViewsPrev)
        ? nvFmt(round1((wViews - wViewsPrev) / elapsed)) + " " + nvT("dash.common.perDay")
        : "—");

    /* Growth rate: 30-day views/reach change vs the previous 30
       days (A4 §1.4) + avg daily change = periodChange / elapsedDays
       (A4 §1.3). Follower trend is rendered from snapshots below
       (B1-NYA). */
    var prevIns = (d.prevInsights.res && d.prevInsights.res.ok) ? d.prevInsights.data : null;
    var totalViewsPrev = sumNumeric(numericSeries(prevIns, "views"));
    var totalReachPrev = sumNumeric(numericSeries(prevIns, "reach"));
    setText($("dashGrowthFollowers", root), nvFmt(followers));
    setText($("dashGrowthViewsChange", root), fmtPct(pctChange(totalViews, totalViewsPrev)));
    setText($("dashGrowthReachChange", root), fmtPct(pctChange(totalReach, totalReachPrev)));
    var days30 = views.length > 1
      ? Math.max(1, daysBetween(views[0].date, views[views.length - 1].date)) : null;
    setText($("dashGrowthAvgDaily", root),
      isNum(totalViews) && isNum(totalViewsPrev) && isNum(days30)
        ? nvFmt(round1((totalViews - totalViewsPrev) / days30)) + " " + nvT("dash.common.perDay") : "—");
    setText($("dashGrowthBestDay", root), best ? shortDay(best.date) + " · " + nvFmt(best.value) : "—");

    /* ---- B1-NYA: follower trend + conversion from snapshots ----
       <2 rows -> "Not yet synced"; fetch failed / 404 -> "Not yet
       available". Conversion = net new followers ÷ profile views over
       the same 30-day window (A1 #44); visits 0 -> "No data". */
    var snap = snapshotRows(d.snapshots);
    var trendEl = $("dashTrendText", root);
    var convEl = $("dashConversionText", root);
    var snapEl = $("dashSnapshotStatus", root);
    var weekNoteEl = $("dashWeeklyFollowersNote", root);
    if (snap.status === "ready" && snap.rows.length >= 2) {
      var win30 = snap.rows.filter(function (r) { return r.ord >= snap.lastOrd - 29; });
      var win7 = snap.rows.filter(function (r) { return r.ord >= snap.lastOrd - 6; });
      var ch30 = win30.length >= 2 ? win30[win30.length - 1].followers - win30[0].followers : null;
      var ch7 = win7.length >= 2 ? win7[win7.length - 1].followers - win7[0].followers : null;
      if (trendEl && isNum(ch30)) {
        var el30 = win30[win30.length - 1].ord - win30[0].ord;
        var trendTxt = nvT("dash.trend.change", { change: signedNum(ch30), days: el30 });
        if (snap.bestDay) trendTxt += " · " + nvT("dash.trend.bestDay", { date: shortDay(snap.bestDay), change: signedNum(snap.bestDelta) });
        setText(trendEl, trendTxt);
      }
      if (weekNoteEl) {
        setText(weekNoteEl, isNum(ch7)
          ? nvT("dash.weekly.followers", { change: signedNum(ch7) })
          : nvT("dash.trend.notSynced"));
      }
      if (convEl) {
        var visits = sumSnapViews(win30);
        if (!isNum(ch30) || !isNum(visits)) setText(convEl, nvT("dash.trend.notSynced"));
        else if (visits === 0) setText(convEl, nvT("dash.conversion.noData"));
        else setText(convEl, nvT("dash.conversion.value", { pct: round1(ch30 / visits * 100), n: signedNum(ch30), visits: nvFmt(visits) }));
      }
      if (snapEl) {
        var lastSnap = snap.rows[snap.rows.length - 1];
        setText(snapEl, nvT("dash.snapshot.ready", { date: shortDay(lastSnap.date), followers: nvFmt(lastSnap.followers) }));
      }
    } else {
      var snapKey = snap.status === "not_available" ? "dash.snapshot.notAvailable" : "dash.snapshot.notSynced";
      var trendKey = snap.status === "not_available" ? "dash.trend.notAvailable" : "dash.trend.notSynced";
      if (trendEl) setText(trendEl, nvT(trendKey));
      if (convEl) setText(convEl, nvT("dash.conversion.notSynced"));
      if (weekNoteEl) setText(weekNoteEl, nvT("dash.trend.notSynced"));
      if (snapEl) setText(snapEl, nvT(snapKey));
    }

    /* Profile views & clicks */
    setText($("dashProfileViewsTotal", root), nvFmt(totalProfileViews));
    var avgPv = avgNumeric(profileViews);
    setText($("dashProfileViewsAvg", root), isNum(avgPv) ? nvFmt(round1(avgPv)) : "—");
    var bestPv = bestDay(profileViews);
    setText($("dashProfileBestDay", root), bestPv ? shortDay(bestPv.date) + " · " + nvFmt(bestPv.value) : "—");
    var tapsOk = d.taps.res && d.taps.res.ok && d.taps.data;
    var tapsTotal = tapsOk ? sumNumeric(numericSeries(d.taps.data, "profile_links_taps")) : null;
    var tapsEl = $("dashProfileClicks", root);
    if (isNum(tapsTotal)) setText(tapsEl, nvFmt(tapsTotal));
    else setText(tapsEl, nvT("dash.common.notAvailable"));

    /* Follows & unfollows (counts only, never names). The metric's
       value may be an object { follows, unfollows } — a bare number
       cannot be split honestly, so it stays unavailable. */
    var fol = d.follows.res && d.follows.res.ok ? seriesFor(d.follows.data, "follows_and_unfollows") : [];
    var fTotal = null, uTotal = null;
    fol.forEach(function (pt) {
      if (pt.value && typeof pt.value === "object") {
        if (isNum(pt.value.follows)) fTotal = (fTotal || 0) + pt.value.follows;
        if (isNum(pt.value.unfollows)) uTotal = (uTotal || 0) + pt.value.unfollows;
      }
    });
    setText($("dashUnfollowsFollows", root), nvFmt(fTotal));
    setText($("dashUnfollowsUnfollows", root), nvFmt(uTotal));
    setText($("dashUnfollowsNet", root),
      isNum(fTotal) && isNum(uTotal) ? nvFmt(fTotal - uTotal) : "—");

    /* Charts */
    renderChart($("dashChartViewsReach", root), {
      labels: views.map(function (p) { return p.date; }),
      area: { values: views.map(function (p) { return p.value; }) },
      dashed: { values: reach.map(function (p) { return p.value; }) }
    });
    renderChart($("dashChartEngagement", root), {
      labels: engagement.map(function (p) { return p.date; }),
      bars: { values: engagement.map(function (p) { return p.value; }) }
    });
    var chartNote = $("dashChartNote", root);
    if (chartNote) {
      chartNote.hidden = views.filter(function (p) { return isNum(p.value); }).length >= 2
        && engagement.filter(function (p) { return isNum(p.value); }).length >= 2;
    }

    /* Reach mix: post counts by format are real (/api/media);
       reach by format needs per-media reach (see probe below). */
    var mediaItems = (d.media.res && d.media.res.ok && Array.isArray(d.media.data.media))
      ? d.media.data.media : [];
    renderMix($("dashMixList", root), mediaItems);
    /* Track C: /api/demographics returns { demographics: [...] } —
       adapt to the {res, data:{insights}} shape that
       renderDemographics already parses. */
    var demoRes = { res: d.demo.res, data: { insights: (d.demo.data && d.demo.data.demographics) || [] } };
    renderDemographics($("dashDemoFollowers", root), demoRes, "follower_demographics");
    renderDemographics($("dashDemoReached", root), demoRes, "reached_audience_demographics");

    /* Top 5 / Rising 5 — probe decides the honest basis. */
    renderTopAndRising(root, mediaItems, followers);
    b2nRenderVelocity(root, d, followers);
    b2nRenderReach(root, d, followers, totalReach, totalProfileViews, totalEngagement);

    renderLastUpdated(root);
  }

  function renderMix(listEl, mediaItems) {
    if (!listEl) return;
    listEl.textContent = "";
    if (!mediaItems.length) {
      var li0 = document.createElement("li");
      li0.textContent = nvT("dash.common.noData");
      listEl.appendChild(li0);
      return;
    }
    var counts = { reel: 0, image: 0, carousel: 0 };
    mediaItems.forEach(function (m) {
      var type = String(m.media_type || "").toUpperCase();
      if (type.indexOf("REEL") !== -1 || type === "VIDEO") counts.reel++;
      else if (type.indexOf("CAROUSEL") !== -1 || type === "CAROUSEL_ALBUM") counts.carousel++;
      else counts.image++;
    });
    [["reel", "dash.mix.reel"], ["image", "dash.mix.image"], ["carousel", "dash.mix.carousel"]]
      .forEach(function (pair) {
        var li = document.createElement("li");
        var name = document.createElement("span");
        name.textContent = nvT(pair[1]);
        var val = document.createElement("span");
        val.className = "nv-mix-val";
        val.textContent = nvT("dash.mix.postsCount", { n: counts[pair[0]] });
        li.appendChild(name);
        li.appendChild(val);
        listEl.appendChild(li);
      });
  }

  function renderDemographics(listEl, result, metricName) {
    if (!listEl) return;
    listEl.textContent = "";
    var top = null;
    if (result.res && result.res.ok) top = extractTopBreakdown(result.data, metricName, 5);
    if (!top) {
      var li = document.createElement("li");
      li.textContent = nvT("dash.common.notAvailable") + " — " + nvT("dash.common.reasonMetric");
      listEl.appendChild(li);
      return;
    }
    top.forEach(function (row) {
      var li = document.createElement("li");
      var name = document.createElement("span");
      name.textContent = row.label;
      var val = document.createElement("span");
      val.className = "nv-mix-val";
      val.textContent = nvFmt(row.value);
      li.appendChild(name);
      li.appendChild(val);
      listEl.appendChild(li);
    });
  }

  function postRow(m, numsText, linkText) {
    var li = document.createElement("li");
    var row = document.createElement("div");
    row.className = "nv-post-row";
    var imgSrc = m.r2_thumbnail_url || m.thumbnail_url || m.media_url || "";
    if (imgSrc) {
      var img = document.createElement("img");
      img.className = "nv-post-thumb";
      img.src = imgSrc;
      img.alt = (m.caption || "Instagram post").slice(0, 120);
      img.loading = "lazy";
      /* H-count: same thumbnail rule as the main grid — one retry, then
         hide the broken image (row keeps caption + counts; no white hole). */
      img.addEventListener("error", function onNvThumbError() {
        if (!img.dataset.nvRetried) { img.dataset.nvRetried = "1"; img.src = imgSrc; }
        else { img.removeEventListener("error", onNvThumbError); img.style.display = "none"; }
      });
      row.appendChild(img);
    }
    var body = document.createElement("div");
    body.className = "nv-post-body";
    if (m.caption) {
      var cap = document.createElement("p");
      cap.className = "nv-post-caption";
      cap.textContent = m.caption;
      body.appendChild(cap);
    }
    var nums = document.createElement("p");
    nums.className = "nv-post-nums";
    nums.textContent = numsText;
    body.appendChild(nums);
    if (m.permalink) {
      var a = document.createElement("a");
      a.className = "nv-post-link";
      a.href = m.permalink;
      a.target = "_blank";
      a.rel = "noopener";
      a.textContent = linkText || m.permalink;
      body.appendChild(a);
    }
    row.appendChild(body);
    li.appendChild(row);
    return li;
  }

  function renderTopAndRising(root, mediaItems, followers) {
    var topList = $("dashTopList", root);
    var topBasis = $("dashTopBasis", root);
    var topEmpty = $("dashTopEmpty", root);
    var risingList = $("dashRisingList", root);
    var risingBasis = $("dashRisingBasis", root);
    var risingEmpty = $("dashRisingEmpty", root);
    if (!topList || !risingList) return;
    topList.textContent = "";
    risingList.textContent = "";
    if (topEmpty) topEmpty.hidden = true;
    if (risingEmpty) risingEmpty.hidden = true;

    if (!mediaItems.length) {
      if (topEmpty) topEmpty.hidden = false;
      if (risingEmpty) {
        setText(risingEmpty, nvT("dash.common.noData"));
        risingEmpty.hidden = false;
      }
      return;
    }
    var scopeNote = nvT("dash.top.fromRecent", { n: mediaItems.length });
    var ids = mediaItems.filter(function (m) { return m && m.id; }).map(function (m) { return m.id; });

    probePerMediaInsights(ids).then(function (supported) {
      if (!supported) {
        /* Honest fallback: rank by likes + comments (real counts
           from /api/media). Rising needs per-post views → not
           available, with the reason — never invented. */
        if (topBasis) setText(topBasis, nvT("dash.top.byLikesNote") + " · " + scopeNote);
        var ranked = mediaItems.slice().sort(function (a, b) {
          var ea = (a.like_count || 0) + (a.comments_count || 0);
          var eb = (b.like_count || 0) + (b.comments_count || 0);
          return eb - ea;
        }).slice(0, 5);
        ranked.forEach(function (m) {
          topList.appendChild(postRow(m,
            nvFmt(m.like_count) + " " + nvT("dash.top.likes") + " · " +
            nvFmt(m.comments_count) + " " + nvT("dash.top.comments"),
            m.permalink));
        });
        if (risingBasis) setText(risingBasis, nvT("dash.rising.notAvailableNote"));
        if (risingEmpty) {
          setText(risingEmpty, nvT("dash.common.notAvailable") + " — " +
            nvT("dash.common.reasonMediaInsights"));
          risingEmpty.hidden = false;
        }
        return;
      }
      /* Per-media insights verified: ER order + views/day order. */
      if (topBasis) setText(topBasis, nvT("dash.top.byEr") + " · " + scopeNote);
      if (risingBasis) setText(risingBasis, nvT("dash.rising.byViewsDay") + " · " + scopeNote);
      var targets = mediaItems.slice(0, PER_MEDIA_FETCH_MAX);
      Promise.all(targets.map(function (m) {
        return fetchPerMediaInsights(m.id).then(function (r) {
          return { media: m, totals: (r.res && r.res.ok) ? perMediaTotals(r.data) : null };
        });
      })).then(function (rows) {
        var withEr = rows.filter(function (r) {
          return r.totals && isNum(engagementRate(r.totals.interactions, r.totals.reach, followers));
        }).map(function (r) {
          r.er = engagementRate(r.totals.interactions, r.totals.reach, followers);
          return r;
        }).sort(function (a, b) { return b.er - a.er; }).slice(0, 5);
        if (!withEr.length) { if (topEmpty) topEmpty.hidden = false; }
        withEr.forEach(function (r) {
          var watchSuffix = isNum(r.totals.avgWatchMs)
            ? " · " + nvT("trackC.reels.avgWatch") + " " + (r.totals.avgWatchMs / 1000).toFixed(1) + "s" : "";
          topList.appendChild(postRow(r.media,
            nvT("dash.top.erLabel") + " " + r.er.toLocaleString("en-US") + "% · " +
            nvFmt(r.totals.views) + " " + nvT("dash.top.views") + watchSuffix, r.media.permalink));
        });
        var today = new Date();
        var rising = rows.filter(function (r) { return r.totals && isNum(r.totals.views); })
          .map(function (r) {
            var posted = r.media.timestamp ? new Date(r.media.timestamp) : null;
            var ageDays = posted ? Math.max(1, Math.round((today - posted) / 86400000)) : 1;
            r.viewsPerDay = round1(r.totals.views / ageDays);
            return r;
          }).sort(function (a, b) { return b.viewsPerDay - a.viewsPerDay; }).slice(0, 5);
        if (!rising.length && risingEmpty) {
          setText(risingEmpty, nvT("dash.common.noData"));
          risingEmpty.hidden = false;
        }
        rising.forEach(function (r) {
          risingList.appendChild(postRow(r.media,
            nvFmt(r.viewsPerDay) + " " + nvT("dash.top.viewsPerDay"), r.media.permalink));
        });
      });
    });
  }


  /* ---------------- Track C — more data (2026-11-26) --------------- */
  /* New Worker endpoints: /api/dashboard (Instagram's own dashboard
     metrics), /api/demographics (fixed: the old calls used
     ?metric=follower_demographics&period=day, which Graph rejects —
     demographics need period=lifetime + timeframe + breakdown),
     /api/stories (active + D1-captured, 24h expiry), /api/hashtags,
     /api/dm/conversations (read-only). Impressions and website taps
     have NO endpoint — Meta removed them; they render as honest
     "Not yet available" cards, never invented numbers. Every Track C
     fetch is best-effort: a failure renders its card unavailable and
     never breaks the main dashboard. The block is rebuilt on every
     dashboard refresh (and on language switch), so hashtag/DM state
     here is transient by design. */
  function trackCFetch(path) {
    return nvFetchJson(path).catch(function () { return { res: null, data: null }; });
  }
  function trackCMk(tag, cls, text) {
    var el = document.createElement(tag);
    if (cls) el.className = cls;
    if (text !== undefined && text !== null) el.textContent = text;
    return el;
  }
  function trackCNum(v) { return isNum(v) ? nvFmt(v) : "—"; }
  function trackCStoryMetric(story, name) {
    if (!story || !Array.isArray(story.insights)) return null;
    for (var i = 0; i < story.insights.length; i++) {
      var it = story.insights[i];
      if (it && it.name === name && Array.isArray(it.values) && it.values.length) {
        return isNum(it.values[0].value) ? it.values[0].value : null;
      }
    }
    return null;
  }
  function trackCEnsureBlock(root) {
    var block = $("nvTrackC", root);
    if (block) return block;
    block = trackCMk("div", "nv-trackc");
    block.id = "nvTrackC";
    block.appendChild(trackCMk("h3", "nv-trackc-title", nvT("trackC.title")));
    block.appendChild(trackCMk("h4", "nv-trackc-h", nvT("trackC.dashboard.title")));
    var dash = trackCMk("p", "nv-trackc-body", "…");
    dash.id = "nvTrackCDash";
    block.appendChild(dash);
    block.appendChild(trackCMk("h4", "nv-trackc-h", nvT("trackC.demo.engaged")));
    var eng = trackCMk("ul", "nv-mix-list");
    eng.id = "nvTrackCEngaged";
    block.appendChild(eng);
    block.appendChild(trackCMk("h4", "nv-trackc-h", nvT("trackC.demo.online")));
    var onl = trackCMk("p", "nv-trackc-body", "—");
    onl.id = "nvTrackCOnline";
    block.appendChild(onl);
    block.appendChild(trackCMk("h4", "nv-trackc-h", nvT("trackC.stories.title")));
    var stories = trackCMk("ul", "nv-trackc-list");
    stories.id = "nvTrackCStories";
    block.appendChild(stories);
    var stBtn = trackCMk("button", "btn btn-ghost", nvT("trackC.stories.loadInsights"));
    stBtn.type = "button";
    stBtn.id = "nvTrackCStoriesBtn";
    block.appendChild(stBtn);
    block.appendChild(trackCMk("h4", "nv-trackc-h", nvT("trackC.hashtag.title")));
    var tagRow = trackCMk("div", "nv-trackc-row");
    var tagInput = trackCMk("input", "nv-trackc-input");
    tagInput.id = "nvTrackCTagInput";
    tagInput.type = "text";
    tagInput.placeholder = nvT("trackC.hashtag.placeholder");
    tagInput.setAttribute("aria-label", nvT("trackC.hashtag.title"));
    var tagBtn = trackCMk("button", "btn btn-ghost", nvT("trackC.hashtag.search"));
    tagBtn.type = "button";
    tagBtn.id = "nvTrackCTagBtn";
    tagRow.appendChild(tagInput);
    tagRow.appendChild(tagBtn);
    block.appendChild(tagRow);
    block.appendChild(trackCMk("p", "nv-trackc-body muted small", nvT("trackC.hashtag.noAuthor")));
    var tagBudget = trackCMk("p", "nv-trackc-body muted small", "");
    tagBudget.id = "nvTrackCTagBudget";
    block.appendChild(tagBudget);
    var tagList = trackCMk("ul", "nv-trackc-list");
    tagList.id = "nvTrackCTagList";
    block.appendChild(tagList);
    block.appendChild(trackCMk("h4", "nv-trackc-h", nvT("trackC.dm.title")));
    block.appendChild(trackCMk("p", "nv-trackc-body muted small", nvT("trackC.dm.note")));
    var dmBtn = trackCMk("button", "btn btn-ghost", nvT("trackC.dm.load"));
    dmBtn.type = "button";
    dmBtn.id = "nvTrackCDmBtn";
    block.appendChild(dmBtn);
    var dmList = trackCMk("ul", "nv-trackc-list");
    dmList.id = "nvTrackCDmList";
    block.appendChild(dmList);
    block.appendChild(trackCMk("h4", "nv-trackc-h", nvT("trackC.nya.title")));
    block.appendChild(trackCMk("p", "nv-trackc-body", nvT("trackC.nya.impressions")));
    block.appendChild(trackCMk("p", "nv-trackc-body", nvT("trackC.nya.website")));
    root.appendChild(block);
    stBtn.addEventListener("click", function () { trackCStoriesInsights(root); });
    tagBtn.addEventListener("click", function () { trackCSearchHashtag(root); });
    tagInput.addEventListener("keydown", function (ev) {
      if (ev.key === "Enter") trackCSearchHashtag(root);
    });
    dmBtn.addEventListener("click", function () { trackCLoadDm(root, null); });
    return block;
  }
  function trackCRenderDashboard(root, r) {
    var el = $("nvTrackCDash", root);
    if (!el) return;
    if (!r || !r.res || !r.res.ok || !r.data) {
      setText(el, nvT("dash.common.notAvailable"));
      return;
    }
    var labels = (r.data.labels) || {};
    var names = ["reach", "accounts_engaged", "total_interactions", "profile_views", "profile_links_taps", "views", "follows_and_unfollows", "replies"];
    var parts = [];
    names.forEach(function (n) {
      var total = sumNumeric(numericSeries(r.data, n));
      parts.push((labels[n] || n) + ": " + trackCNum(total));
    });
    setText(el, parts.join(" · "));
  }
  function trackCRenderDemographics(root, d) {
    var demoRes = { res: null, data: { insights: [] } };
    if (d && d.demo && d.demo.res && d.demo.res.ok && d.demo.data) {
      demoRes = { res: d.demo.res, data: { insights: d.demo.data.demographics || [] } };
    }
    renderDemographics($("nvTrackCEngaged", root), demoRes, "engaged_audience_demographics");
    var onl = $("nvTrackCOnline", root);
    if (!onl) return;
    var txt = "—";
    if (d && d.demo && d.demo.data && Array.isArray(d.demo.data.online_followers)) {
      var arr = d.demo.data.online_followers;
      for (var i = arr.length - 1; i >= 0; i--) {
        var vals = arr[i] && arr[i].values;
        if (!Array.isArray(vals) || !vals.length) continue;
        var v = vals[vals.length - 1] && vals[vals.length - 1].value;
        if (isNum(v)) { txt = nvFmt(v); break; }
        if (v && typeof v === "object") {
          var bestH = null, bestV = -1;
          Object.keys(v).forEach(function (h) {
            if (isNum(v[h]) && v[h] > bestV) { bestV = v[h]; bestH = h; }
          });
          if (bestH !== null) { txt = nvT("trackC.demo.onlinePeak", { hour: bestH, count: nvFmt(bestV) }); break; }
        }
      }
    }
    setText(onl, txt);
  }
  function trackCRenderStories(root, stories) {
    var list = $("nvTrackCStories", root);
    if (!list) return;
    list.textContent = "";
    if (!stories || !stories.length) {
      list.appendChild(trackCMk("li", null, nvT("trackC.stories.empty")));
      return;
    }
    stories.forEach(function (s) {
      var li = trackCMk("li", "nv-trackc-story");
      var imgSrc = s.thumbnail_url || (s.media_type === "IMAGE" ? s.media_url : "");
      if (imgSrc) {
        var img = document.createElement("img");
        img.className = "nv-post-thumb";
        img.src = imgSrc;
        img.alt = "Story";
        img.loading = "lazy";
        li.appendChild(img);
      }
      var body = trackCMk("div", "nv-post-body");
      var when = s.timestamp ? s.timestamp.slice(0, 10) + " " + s.timestamp.slice(11, 16) + " UTC" : "—";
      var nums = when + " · " + (s.source === "live" ? nvT("trackC.stories.live") : nvT("trackC.stories.captured"));
      if (s.expired) nums += " · " + nvT("trackC.stories.expired");
      var views = trackCStoryMetric(s, "views");
      var reach = trackCStoryMetric(s, "reach");
      if (views !== null || reach !== null) {
        nums += " · " + nvT("trackC.stories.views") + " " + trackCNum(views) + " · " +
          nvT("trackC.stories.reach") + " " + trackCNum(reach);
      }
      body.appendChild(trackCMk("p", "nv-post-nums", nums));
      if (s.permalink) {
        var a = trackCMk("a", "nv-post-link", s.permalink);
        a.href = s.permalink;
        a.target = "_blank";
        a.rel = "noopener";
        body.appendChild(a);
      }
      li.appendChild(body);
      list.appendChild(li);
    });
  }
  function trackCStoriesInsights(root) {
    trackCFetch("/api/stories?insights=1").then(function (r) {
      if (r && r.res && r.res.ok && r.data) trackCRenderStories(root, r.data.stories || []);
    });
  }
  function trackCSearchHashtag(root) {
    var input = $("nvTrackCTagInput", root);
    var list = $("nvTrackCTagList", root);
    var budget = $("nvTrackCTagBudget", root);
    if (!input || !list) return;
    var q = (input.value || "").replace(/^#+/, "").trim();
    if (!q) return;
    list.textContent = "";
    list.appendChild(trackCMk("li", null, "…"));
    trackCFetch("/api/hashtags?q=" + encodeURIComponent(q) + "&kind=recent&limit=10").then(function (r) {
      list.textContent = "";
      if (!r || !r.res || !r.res.ok || !r.data) {
        list.appendChild(trackCMk("li", null, nvT("dash.common.notAvailable")));
        return;
      }
      if (budget) {
        setText(budget, nvT("trackC.hashtag.budget") + ": " +
          (isNum(r.data.budget_used_7d) ? r.data.budget_used_7d : "—") + " / " +
          (isNum(r.data.budget_limit_7d) ? r.data.budget_limit_7d : 30));
      }
      var media = Array.isArray(r.data.media) ? r.data.media : [];
      if (!media.length) {
        list.appendChild(trackCMk("li", null, nvT("dash.common.noData")));
        return;
      }
      media.forEach(function (m) {
        list.appendChild(postRow(m,
          nvFmt(m.like_count) + " " + nvT("dash.top.likes") + " · " +
          nvFmt(m.comments_count) + " " + nvT("dash.top.comments"),
          m.permalink));
      });
    });
  }
  function trackCLoadDm(root, convId) {
    var list = $("nvTrackCDmList", root);
    if (!list) return;
    list.textContent = "";
    list.appendChild(trackCMk("li", null, "…"));
    var path = convId
      ? "/api/dm/conversations?conversation_id=" + encodeURIComponent(convId)
      : "/api/dm/conversations?limit=10";
    trackCFetch(path).then(function (r) {
      list.textContent = "";
      if (!r || !r.res || !r.res.ok || !r.data) {
        list.appendChild(trackCMk("li", null, nvT("dash.common.notAvailable")));
        return;
      }
      if (convId) {
        var msgs = Array.isArray(r.data.messages) ? r.data.messages : [];
        if (!msgs.length) {
          list.appendChild(trackCMk("li", null, nvT("dash.common.noData")));
          return;
        }
        list.appendChild(trackCMk("li", "muted small", nvT("trackC.dm.messagesNote")));
        msgs.forEach(function (m) {
          var from = (m.from && m.from.username) || "?";
          var text = (m.message || "").slice(0, 500) || "—";
          var when = m.created_time ? String(m.created_time).slice(0, 16).replace("T", " ") : "";
          list.appendChild(trackCMk("li", null, from + ": " + text + (when ? " · " + when : "")));
        });
        var back = trackCMk("button", "btn btn-ghost", nvT("trackC.dm.back"));
        back.type = "button";
        back.addEventListener("click", function () { trackCLoadDm(root, null); });
        list.appendChild(back);
        return;
      }
      var convs = Array.isArray(r.data.conversations) ? r.data.conversations : [];
      if (!convs.length) {
        list.appendChild(trackCMk("li", null, nvT("trackC.dm.empty")));
        return;
      }
      convs.forEach(function (c) {
        var names = [];
        var parts = (c.participants && c.participants.data) || c.participants || [];
        if (Array.isArray(parts)) {
          parts.forEach(function (p) { if (p && p.username) names.push(p.username); });
        }
        var label = names.length ? names.join(", ") : String(c.id || "?");
        var when = c.updated_time ? String(c.updated_time).slice(0, 16).replace("T", " ") : "";
        var btn = trackCMk("button", "btn btn-ghost", label + (when ? " · " + when : ""));
        btn.type = "button";
        btn.addEventListener("click", function () { trackCLoadDm(root, String(c.id)); });
        var li = trackCMk("li", null);
        li.appendChild(btn);
        list.appendChild(li);
      });
    });
  }
  /* Rebuilds the Track C block (fresh language) and fills it from the
     dashboard data already loaded + two best-effort fetches. Called
     from refreshDashboard after renderDashboard. */
  function refreshTrackC(root, d) {
    if (!root) return;
    var old = $("nvTrackC", root);
    if (old) old.remove();
    trackCEnsureBlock(root);
    trackCRenderDemographics(root, d);
    var today = istDateString(new Date());
    var since30 = istDateString(addDays(new Date(), -29));
    trackCFetch("/api/dashboard?since=" + since30 + "&until=" + today).then(function (r) {
      trackCRenderDashboard(root, r);
    });
    trackCFetch("/api/stories").then(function (r) {
      if (r && r.res && r.res.ok && r.data) trackCRenderStories(root, r.data.stories || []);
      else trackCRenderStories(root, []);
    });
  }

  /* ---------------- SVG charts (CartesianGrid + area + dashed) ----- */
  function svgEl(name, attrs) {
    var el = document.createElementNS(SVG_NS, name);
    if (attrs) {
      Object.keys(attrs).forEach(function (k) {
        if (k === "style") el.setAttribute("style", attrs[k]);
        else el.setAttribute(k, attrs[k]);
      });
    }
    return el;
  }
  function renderChart(container, cfg) {
    if (!container) return;
    container.textContent = "";
    var labels = cfg.labels || [];
    var areaVals = cfg.area ? cfg.area.values : null;
    var dashVals = cfg.dashed ? cfg.dashed.values : null;
    var barVals = cfg.bars ? cfg.bars.values : null;
    var primary = areaVals || barVals || dashVals || [];
    var numeric = [];
    primary.forEach(function (v) { if (isNum(v)) numeric.push(v); });
    if (dashVals) dashVals.forEach(function (v) { if (isNum(v)) numeric.push(v); });
    if (numeric.length < 2) {
      var p = document.createElement("p");
      p.className = "muted small";
      p.textContent = nvT("dash.charts.notEnoughData");
      container.appendChild(p);
      return;
    }
    var W = 560, H = 220, PL = 44, PR = 12, PT = 12, PB = 28;
    var maxV = Math.max.apply(null, numeric);
    var yMax = maxV > 0 ? maxV * 1.1 : 1;
    function x(i) { return PL + (i / Math.max(1, labels.length - 1)) * (W - PL - PR); }
    function y(v) { return PT + (1 - v / yMax) * (H - PT - PB); }

    var svg = svgEl("svg", { viewBox: "0 0 " + W + " " + H, role: "img" });
    /* CartesianGrid: horizontal + vertical grid lines. */
    for (var g = 0; g <= 4; g++) {
      var gy = PT + (g / 4) * (H - PT - PB);
      svg.appendChild(svgEl("line", {
        x1: PL, y1: gy, x2: W - PR, y2: gy,
        style: "stroke:var(--border);stroke-width:1"
      }));
      var gt = svgEl("text", {
        x: PL - 6, y: gy + 4, "text-anchor": "end",
        style: "fill:var(--muted);font-size:10px"
      });
      gt.textContent = nvFmt(Math.round(yMax * (1 - g / 4)));
      svg.appendChild(gt);
    }
    var step = Math.max(1, Math.floor(labels.length / 6));
    for (var lx = 0; lx < labels.length; lx += step) {
      var vx = x(lx);
      svg.appendChild(svgEl("line", {
        x1: vx, y1: PT, x2: vx, y2: H - PB,
        style: "stroke:var(--border);stroke-width:1;opacity:0.5"
      }));
      var lt = svgEl("text", {
        x: vx, y: H - 8, "text-anchor": "middle",
        style: "fill:var(--muted);font-size:10px"
      });
      lt.textContent = shortDay(labels[lx]);
      svg.appendChild(lt);
    }
    function linePath(values) {
      var d = "", started = false;
      for (var i = 0; i < values.length; i++) {
        if (!isNum(values[i])) { started = false; continue; }
        d += (started ? " L " : " M ") + x(i).toFixed(1) + " " + y(values[i]).toFixed(1);
        started = true;
      }
      return d;
    }
    /* Growth/views area fill. */
    if (areaVals) {
      var d = linePath(areaVals);
      var first = -1, last = -1;
      for (var i = 0; i < areaVals.length; i++) {
        if (isNum(areaVals[i])) { if (first < 0) first = i; last = i; }
      }
      if (d && first >= 0) {
        var area = svgEl("path", {
          d: d + " L " + x(last).toFixed(1) + " " + (H - PB) +
               " L " + x(first).toFixed(1) + " " + (H - PB) + " Z",
          style: "fill:var(--accent-soft);stroke:none"
        });
        svg.appendChild(area);
        svg.appendChild(svgEl("path", {
          d: d, fill: "none",
          style: "stroke:var(--accent);stroke-width:2"
        }));
      }
    }
    /* Engagement bars. */
    if (barVals) {
      var bw = Math.max(2, ((W - PL - PR) / Math.max(1, barVals.length)) * 0.6);
      for (var bi = 0; bi < barVals.length; bi++) {
        if (!isNum(barVals[bi])) continue;
        svg.appendChild(svgEl("rect", {
          x: (x(bi) - bw / 2).toFixed(1), y: y(barVals[bi]).toFixed(1),
          width: bw.toFixed(1), height: Math.max(0, (H - PB) - y(barVals[bi])).toFixed(1),
          rx: 2, style: "fill:var(--accent);opacity:0.75"
        }));
      }
    }
    /* Reach dashed line. */
    if (dashVals) {
      var dd = linePath(dashVals);
      if (dd) {
        svg.appendChild(svgEl("path", {
          d: dd, fill: "none",
          style: "stroke:var(--muted);stroke-width:2;stroke-dasharray:5 4"
        }));
      }
    }
    container.appendChild(svg);
  }

  /* ---------------- public API: dashboard -------------------------- */
  function refreshDashboard() {
    if (!state.root || state.refreshing) return Promise.resolve(false);
    state.refreshing = true;
    renderError(state.root, null);
    return loadDashboardData().then(function (d) {
      state.lastData = d;
      state.lastRefreshAt = Date.now();
      state.lastUpdatedAt = new Date();
      if (d.unauthorized) {
        renderError(state.root, nvT("dash.sessionExpired"));
      }
      renderDashboard(state.root, d);
      refreshTrackC(state.root, d);
      state.refreshing = false;
      return true;
    }).catch(function () {
      state.refreshing = false;
      renderError(state.root, nvT("dash.refreshFailed"));
      return false;
    });
  }

  function reapplyDashboardLang() {
    if (!state.root || !state.lastData) return;
    renderLastUpdated(state.root);
    renderDashboard(state.root, state.lastData);
    refreshTrackC(state.root, state.lastData);
  }

  function mountDashboard(rootEl) {
    var root = rootEl || document.getElementById("nv-panel-overview");
    if (!root || !root.querySelector("#dashDailyViews")) {
      /* The integrator pastes section.html first; without that markup
         there is nothing honest to mount into. */
      if (typeof console !== "undefined" && console.warn) {
        console.warn("[B1] mountDashboard: overview markup (section.html) not found — skipping.");
      }
      return false;
    }
    state.root = root;
    state.mounted = true;
    var btn = $("dashRefreshBtn", root);
    if (btn && !btn.dataset.wired) {
      btn.dataset.wired = "1";
      btn.addEventListener("click", refreshDashboard);
    }
    renderLastUpdated(root);
    startAutoRefresh();
    refreshDashboard();
    return true;
  }

  /* ---------------- auto refresh: 5 min + 30 min background -------- */
  function startAutoRefresh() {
    if (state.timersStarted) return;
    state.timersStarted = true;
    state.autoTimer = setInterval(function () {
      if (document.hidden) return; /* don't burn Graph calls unseen */
      refreshDashboard();
    }, AUTO_REFRESH_MS);
    state.bgTimer = setInterval(function () {
      if (document.hidden) return;
      refreshAllSections();
    }, BACKGROUND_REFRESH_MS);
    document.addEventListener("visibilitychange", function () {
      if (!document.hidden && state.mounted &&
          Date.now() - state.lastRefreshAt > AUTO_REFRESH_MS) {
        refreshDashboard();
      }
    });
  }
  function stopAutoRefresh() {
    if (state.autoTimer) clearInterval(state.autoTimer);
    if (state.bgTimer) clearInterval(state.bgTimer);
    state.autoTimer = null;
    state.bgTimer = null;
    state.timersStarted = false;
  }

  /* ---------------- tab shell -------------------------------------- */
  var TAB_KEYS = ["overview", "content", "comments", "trends", "history", "reports", "settings"];

  function showTab(key) {
    if (TAB_KEYS.indexOf(key) < 0) key = "overview";
    TAB_KEYS.forEach(function (k) {
      var tab = document.getElementById("nv-tab-" + k);
      var panel = document.getElementById("nv-panel-" + k);
      var active = k === key;
      if (tab) {
        tab.classList.toggle("is-active", active);
        tab.setAttribute("aria-selected", active ? "true" : "false");
      }
      if (panel) panel.hidden = !active;
    });
    var panel = document.getElementById("nv-panel-" + key);
    if (panel && !panel.dataset.mounted) {
      var entry = window.NextViralSections && window.NextViralSections[key];
      if (entry && typeof entry.mount === "function") {
        try {
          if (entry.mount(panel) !== false) panel.dataset.mounted = "1";
        } catch (e) { /* leave the honest placeholder in place */ }
      }
    }
    return key;
  }

  function mountTabShell(shellEl) {
    var shell = shellEl || document.querySelector("[data-nv-shell]");
    if (!shell || shell.dataset.wired) return false;
    shell.dataset.wired = "1";
    /* Overview is this fragment's own section. */
    registerSection("overview", {
      mount: function (panel) { return mountDashboard(panel); },
      refresh: function () { return refreshDashboard(); }
    });
    shell.querySelectorAll("[data-tab]").forEach(function (btn) {
      btn.addEventListener("click", function () { showTab(btn.getAttribute("data-tab")); });
    });
    showTab("overview");
    return true;
  }

  function registerSection(key, entry) {
    if (!window.NextViralSections) window.NextViralSections = {};
    window.NextViralSections[key] = entry;
    /* If its panel is already open, mount it right away. */
    var panel = document.getElementById("nv-panel-" + key);
    if (panel && !panel.hidden && !panel.dataset.mounted &&
        entry && typeof entry.mount === "function") {
      try {
        if (entry.mount(panel) !== false) panel.dataset.mounted = "1";
      } catch (e) { /* placeholder stays */ }
    }
  }

  function refreshAllSections() {
    var jobs = [refreshDashboard()];
    var reg = window.NextViralSections || {};
    TAB_KEYS.forEach(function (k) {
      if (k === "overview") return;
      var entry = reg[k];
      if (entry && typeof entry.refresh === "function") {
        try { jobs.push(Promise.resolve(entry.refresh())); } catch (e) { /* next */ }
      }
    });
    return Promise.allSettled(jobs);
  }

  /* ---------------- expose ----------------------------------------- */
  if (!window.NextViralSections) window.NextViralSections = {};
  window.NextViralDashboard = {
    mountDashboard: mountDashboard,
    refreshDashboard: refreshDashboard,
    reapplyDashboardLang: reapplyDashboardLang,
    mountTabShell: mountTabShell,
    registerSection: registerSection,
    refreshAllSections: refreshAllSections,
    showTab: showTab,
    startAutoRefresh: startAutoRefresh,
    stopAutoRefresh: stopAutoRefresh,
    AUTO_REFRESH_MS: AUTO_REFRESH_MS,
    BACKGROUND_REFRESH_MS: BACKGROUND_REFRESH_MS
  };
})();

/* ==================================================================
   B9 integration — B2-content (section.js, inlined verbatim; logic unchanged)
   ================================================================== */
/* B2 — Content + Best Time to Post (FRAGMENT, not wired into app.js yet).
 *
 * Data contract (A3 Worker API map — read-only, Worker untouched):
 *   GET /api/media?limit=100  -> { ok, media: [{ id, media_type, media_url,
 *     thumbnail_url, caption, timestamp, like_count, comments_count, permalink }] }
 *   No per-post reach/views/saves/shares in that response. A1 claims
 *   GET /api/insights?media_id= exists; A3 (worker.js audit) says no per-post
 *   insights route exists. This fragment therefore PROBES that query form once
 *   (one media id). If it answers with insights, per-post views/reach/shares/
 *   saves enable the true ER + Virality Score; if it 404s/fails, those fields
 *   stay null and the UI shows "—" / "Not yet available" — never invented.
 *   Per-post insights, when available, are fetched for at most 50 posts.
 *
 * Shared helpers from app.js are used when present (fetchJson, fmt, t, $);
 * tiny local fallbacks exist only so the fragment does not crash standalone.
 * No demo/hardcoded numbers or accounts. No secrets/tokens. textContent /
 * createElement only — no innerHTML with data.
 *
 * Public API (integration calls these): mountContent(rootEl), refreshContent().
 * Also exposed as window.NextViralContent = { mountContent, refreshContent }.
 */
(function () {
  "use strict";

  /* ---------- shared helpers (app.js) with local fallbacks ---------- */
  var API_BASE_FALLBACK = "https://next-viral-api.next-viral.workers.dev";
  function apiBase() {
    return (typeof API_BASE === "string" && API_BASE) || API_BASE_FALLBACK;
  }
  function apiFetch(path) {
    if (typeof fetchJson === "function") return fetchJson(path);
    var ctrl = new AbortController();
    var timer = setTimeout(function () { ctrl.abort(); }, 30000);
    return fetch(apiBase() + path, { credentials: "include", signal: ctrl.signal })
      .then(function (res) { return res.json().catch(function () { return {}; }).then(function (d) { return { res: res, data: d }; }); })
      .finally(function () { clearTimeout(timer); });
  }
  function fmtNum(n) {
    if (typeof fmt === "function") return fmt(n);
    return typeof n === "number" ? n.toLocaleString("en-US") : "—";
  }
  function tr(key, vars) {
    if (typeof t === "function") return t(key, vars);
    var s = (FALLBACK_EN[key] || key);
    if (vars) for (var k in vars) s = s.replace("{" + k + "}", String(vars[k]));
    return s;
  }
  /* Minimal EN fallback for dynamic strings only (static markup uses
     data-i18n + STRINGS after the coordinator merges i18n.json). */
  var FALLBACK_EN = {
    "content.b2n.age0": "0–7 days",
    "content.b2n.age1": "8–30 days",
    "content.b2n.age2": "31–90 days",
    "content.b2n.age3": "Over 90 days",
    "content.b2n.ageColAge": "Post age",
    "content.b2n.ageNote": "Median views per day, grouped by how old the post is. Older posts had more time — views per day keeps the comparison fair.",
    "content.b2n.ageTitle": "Views per day by post age",
    "content.b2n.colGroup": "Group",
    "content.b2n.colMedEr": "Median ER",
    "content.b2n.colMedVpd": "Median views / day",
    "content.b2n.colPosts": "Posts",
    "content.b2n.colShare": "Share",
    "content.b2n.depthMedian": "Median comments / 100 likes",
    "content.b2n.depthNote": "Comments per 100 likes (median). More comments per like means people talk, not just tap.",
    "content.b2n.depthTitle": "Conversation depth",
    "content.b2n.depthTop": "Top posts by comments / 100 likes",
    "content.b2n.emojiNote": "Median engagement rate of posts with at least one emoji in the caption vs without.",
    "content.b2n.emojiTitle": "Emoji in captions",
    "content.b2n.emojiWith": "With emoji",
    "content.b2n.emojiWithout": "Without emoji",
    "content.b2n.mentionsNote": "Median engagement rate of posts that mention another account vs posts that mention nobody.",
    "content.b2n.mentionsTitle": "@-mentions in captions",
    "content.b2n.mentionsWith": "Mentions someone",
    "content.b2n.mentionsWithout": "Mentions nobody",
    "content.b2n.mixNote": "Share of your synced posts by format. Compare with Reach mix on the Overview tab — what you publish most is not always what reaches most.",
    "content.b2n.mixTitle": "What you publish",
    "content.b2n.momentumNote": "Median views per day of your 5 newest posts vs your 5 oldest posts. Views per day removes the age advantage.",
    "content.b2n.momentumOlder": "5 oldest posts",
    "content.b2n.momentumRecent": "5 newest posts",
    "content.b2n.momentumTitle": "Momentum — recent vs older posts",
    "content.b2n.momentumVerdict": "Recent {a} vs older {b} views / day",
    "content.b2n.noInsights": "Not yet available — per-post insights are needed.",
    "content.b2n.noPosts": "No posts yet.",
    "content.b2n.notEnough": "Not enough data — at least 2 posts are needed in a group.",
    "content.b2n.streakCurrent": "Current streak",
    "content.b2n.streakLongest": "Longest streak",
    "content.b2n.streakNote": "Consecutive weeks with at least one post (IST weeks start Monday). A missed week breaks the streak.",
    "content.b2n.streakTitle": "Posting streak",
    "content.b2n.streakWeeks": "{n} weeks",
    "content.b2n.tagsNote": "Median engagement rate of posts with hashtags vs without. A difference from 1–2 posts proves nothing.",
    "content.b2n.tagsTitle": "Hashtags on or off",
    "content.b2n.tagsWith": "With hashtags",
    "content.b2n.tagsWithout": "Without hashtags",
    "content.stateLoading": "Loading your posts…",
    "content.stateNotConnected": "Connect Instagram to see your content.",
    "content.stateLoadFailed": "Your posts could not be loaded right now.",
    "content.stateNotEnoughPosts": "Not enough history yet — post at least 10 times and this will appear.",
    "content.updated": "Last updated {date}",
    "content.samplePosts": "{n} posts",
    "content.sampleDays": "{n} days",
    "content.confHigh": "High",
    "content.confMedium": "Medium",
    "content.confLow": "Low",
    "content.verdictEqual": "Equal — average views differ by less than 5%.",
    "content.verdictReelsHigher": "Reels higher on average views.",
    "content.verdictPostsHigher": "Posts higher on average views.",
    "content.verdictInsufficient": "Not enough data — average views are not available yet.",
    "content.bestSlotsNone": "—",
    "content.slotLabel": "{start}–{end}",
    "content.storyExpired": "Story expired — metrics are no longer shown after 24 hours.",
    "content.engLabel": "engagement {n}",
    "content.erUnavailable": "ER —",
    "content.scoreLabel": "Score {n}",
    "content.postsInNiche": "{n} posts",
    "content.trendNone": "Trend: none",
    "content.hashtagQuotaUsed": "0 of 30 used (rolling 7 days)",
    "content.captionDrafts.copied": "Copied",
    "content.captionDrafts.copy": "Copy",
    "content.captionDrafts.copyFailed": "Copy failed — select the text and copy it manually.",
    "content.captionDrafts.empty": "Not yet synced",
    "content.captionDrafts.fromBest": "From your best post",
    "content.captionDrafts.fromTemplate": "From your saved template",
    "content.captionDrafts.fromWords": "From your best caption words",
    "content.captionDrafts.note": "Template-based drafts from your own best captions and saved templates. Drafts only — nothing is posted from here.",
    "content.captionDrafts.patternNew": "New post: {words}",
    "content.captionDrafts.patternQuestion": "{word} — what do you think?",
    "content.captionDrafts.templatesCount": "{n} saved templates",
    "content.captionDrafts.title": "Caption draft suggestions",
    "content.captionLength.bucket.long": "Long — over 150 characters",
    "content.captionLength.bucket.medium": "Medium — 50–150 characters",
    "content.captionLength.bucket.short": "Short — under 50 characters",
    "content.captionLength.bucketsTitle": "By caption length",
    "content.captionLength.ctaNote": "CTA is detected by keyword guess only — words like “link in bio”, “comment”, “share”, “save”, “follow”, “DM”, “link”. This is a guess, not a certainty.",
    "content.captionLength.ctaTitle": "Call to action (CTA)",
    "content.captionLength.ctaWith": "With CTA",
    "content.captionLength.ctaWithout": "Without CTA",
    "content.captionLength.empty": "No posts to analyse yet.",
    "content.captionLength.medianLabel": "median",
    "content.captionLength.metricEng": "ER is not available yet, so the median shown is engagement (likes + comments).",
    "content.captionLength.metricEr": "Median shown is ER (engagement rate).",
    "content.captionLength.note": "Caption length in characters (hashtags included). Short: under 50 characters. Medium: 50–150 characters. Long: over 150 characters.",
    "content.captionLength.notEnough": "Not enough data",
    "content.captionLength.posts": "{n} posts",
    "content.captionLength.title": "Caption length & CTA",
    "content.tryAgain": "Try again",
    /* MISSING-8 #34 pre-publish fallback */
    "content.prePublish.benchmark": "Benchmarks from your {n} published posts.",
    "content.prePublish.captionLabel": "Caption length (characters)",
    "content.prePublish.ctaLabel": "Includes a call to action",
    "content.prePublish.formatCarousel": "Carousel",
    "content.prePublish.formatLabel": "Format",
    "content.prePublish.formatPhoto": "Photo",
    "content.prePublish.formatReel": "Reel",
    "content.prePublish.hashtagsLabel": "Hashtags (0–30)",
    "content.prePublish.itemCaption": "Caption length",
    "content.prePublish.itemCta": "Call to action",
    "content.prePublish.itemFormat": "Format",
    "content.prePublish.itemHashtags": "Hashtags",
    "content.prePublish.itemSlot": "Time slot (IST)",
    "content.prePublish.note": "Pick the plan for your next post. Each item is scored from your own published posts — a checklist hint only, never a promise.",
    "content.prePublish.notEnough": "Not enough history yet — at least 5 posts with engagement are needed before this check can score.",
    "content.prePublish.probabilityLabel": "Likelihood, not a guarantee",
    "content.prePublish.reasonAbove": "Above your overall median",
    "content.prePublish.reasonBelow": "Below your overall median",
    "content.prePublish.reasonCtaFlat": "In your history a call to action makes little difference",
    "content.prePublish.reasonCtaNo": "No call to action chosen",
    "content.prePublish.reasonCtaYes": "Posts with a call to action do better in your history",
    "content.prePublish.reasonDetailBest": "Median engagement {n} · best {m}",
    "content.prePublish.reasonDetailCta": "Median engagement {n} · without a call to action {m}",
    "content.prePublish.reasonDetailOverall": "Median engagement {n} · overall median {m}",
    "content.prePublish.reasonHigh": "Close to your best",
    "content.prePublish.reasonLow": "Well below your best",
    "content.prePublish.reasonMid": "About half of your best",
    "content.prePublish.reasonNear": "Near your overall median",
    "content.prePublish.reasonThin": "Too few matching posts to judge — scored in the middle",
    "content.prePublish.reasonTop": "Your best in your history",
    "content.prePublish.reasonWeak": "Well below your overall median",
    "content.prePublish.score": "Score {n} / 89",
    "content.prePublish.slotLabel": "Time slot (IST)",
    "content.prePublish.title": "Pre-publish virality check",
    "content.bestFormat.carousel": "Carousel",
    "content.bestFormat.colBestSlot": "Best slot (IST)",
    "content.bestFormat.colFormat": "Format",
    "content.bestFormat.colMedian": "Median",
    "content.bestFormat.colPosts": "Posts in slot",
    "content.bestFormat.metricEng": "median engagement {n}",
    "content.bestFormat.metricVpd": "median views/day {n}",
    "content.bestFormat.note": "Each format is measured separately, in 3-hour IST slots. When views are available the score is median views per day (age-normalised); otherwise it is median engagement (likes + comments) compared within the same age band, so an older post does not win just for being older. At least 2 posts per format are needed. Suggestion only — never a guarantee.",
    "content.bestFormat.notEnough": "Not enough data yet — at least 2 posts of this format are needed.",
    "content.bestFormat.photos": "Photos",
    "content.bestFormat.reels": "Reels",
    "content.bestFormat.title": "Best time per format"
  };
  function el(id, root) {
    if (typeof $ === "function" && !root) return $(id);
    return root ? root.querySelector("#" + id) : document.getElementById(id);
  }
  function setText(node, text) { if (node) node.textContent = text; }
  function showNode(node, show) { if (node) node.hidden = !show; }

  /* ---------- constants (A4 space logic, verbatim where stated) ---------- */
  var MEDIA_LIMIT = 100;            /* Worker max for /api/media (A2/A3) */
  var INSIGHTS_CAP = 50;            /* per-post insight fetch cap */
  var MIN_SAMPLE_BEST_TIME = 10;    /* A4 §2.4: <10 usable posts -> no recommendation */
  var CONF_HIGH_AT = 20;            /* A4 §2.4: >=20 -> high, else medium (low if <10) */
  var SLOT_COUNT = 8, SLOT_HOURS = 3;
  var TOP_N = 10, VIRALITY_N = 5, HASHTAG_N = 10, WORD_N = 10, NICHE_N = 6, NICHE_MIN_POSTS = 3;
  var HASHTAG_QUOTA = 30;           /* A4 §2.5: 30 unique hashtags / rolling 7 days */
  var HASHTAG_RE = /#([\p{L}\p{N}_]+)/gu; /* A4 §2.5, incl. Bengali script */
  var WEEKDAYS_EN = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
  var WEEKDAYS_BN = ["রবিবার", "সোমবার", "মঙ্গলবার", "বুধবার", "বৃহস্পতিবার", "শুক্রবার", "শনিবার"];
  var STOP_EN = new Set(("the a and of to in on for with is are this that it my your our we you i me so very just now today new post reel video photo instagram").split(" "));
  var STOP_BN = new Set(["আমি", "আমরা", "তুমি", "আপনি", "এই", "সেই", "কি", "কী", "আর", "এবং", "ও", "এর", "কে", "থেকে", "জন্য", "করে", "করি", "আমার", "তোমার", "আজ", "নতুন"]);

  /* ---------- small pure helpers ---------- */
  function num(v) { return typeof v === "number" && isFinite(v) ? v : null; }
  function median(xs) {
    var a = xs.filter(function (v) { return typeof v === "number" && isFinite(v); }).sort(function (x, y) { return x - y; });
    if (!a.length) return null;
    var m = Math.floor(a.length / 2);
    return a.length % 2 ? a[m] : (a[m - 1] + a[m]) / 2;
  }
  function avg(xs) {
    var a = xs.filter(function (v) { return typeof v === "number" && isFinite(v); });
    if (!a.length) return null;
    return a.reduce(function (s, v) { return s + v; }, 0) / a.length;
  }
  function clamp01(v) { return Math.max(0, Math.min(1, v)); }
  function ageDays(ts, now) {
    var d = (now - new Date(ts).getTime()) / 86400000;
    return isFinite(d) && d >= 0 ? d : null;
  }
  /* IST hour (0-23) + weekday index (0=Sunday) for a timestamp. */
  var istFmt = null;
  try {
    istFmt = new Intl.DateTimeFormat("en-GB", { timeZone: "Asia/Kolkata", weekday: "short", hour: "2-digit", hour12: false });
  } catch (e) { istFmt = null; }
  function istParts(ts) {
    var d = new Date(ts);
    if (istFmt) {
      var parts = {};
      istFmt.formatToParts(d).forEach(function (p) { parts[p.type] = p.value; });
      var h = parseInt(parts.hour, 10);
      if (h === 24) h = 0;
      var wd = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].indexOf(parts.weekday);
      return { hour: isNaN(h) ? null : h, weekday: wd < 0 ? null : wd };
    }
    /* Fallback only if Intl time-zone support is missing: UTC+5:30. */
    var shifted = new Date(d.getTime() + 5.5 * 3600000);
    return { hour: shifted.getUTCHours(), weekday: shifted.getUTCDay() };
  }
  function weekdayName(idx) {
    var lang = "en";
    try { lang = (typeof window !== "undefined" && window.localStorage.getItem("nv-lang")) || "en"; } catch (e) {}
    return (lang === "bn" ? WEEKDAYS_BN : WEEKDAYS_EN)[idx] || "—";
  }
  function slotLabel(i) {
    var start = i * SLOT_HOURS, end = start + SLOT_HOURS;
    function h(x) {
      if (x === 0) return "12 AM"; if (x === 12) return "12 PM";
      return x < 12 ? x + " AM" : (x - 12) + " PM";
    }
    return h(start) + "–" + h(end % 24 === 0 ? 24 : end % 24);
  }
  /* A4 §2.1 media-type normalisation: reel/video -> reel, carousel/album -> carousel, else image. */
  function normType(mt) {
    var s = String(mt || "").toLowerCase();
    if (s.indexOf("reel") !== -1 || s === "video") return "reel";
    if (s.indexOf("carousel") !== -1 || s.indexOf("album") !== -1) return "carousel";
    if (s === "story") return "story";
    return "image";
  }
  function interactionsOf(p) {
    var l = num(p.like_count), c = num(p.comments_count);
    if (l === null && c === null) return null;
    return (l || 0) + (c || 0);
  }

  /* ---------- state ---------- */
  var rootEl = null, wired = false;
  var state = { posts: [], insights: {}, insightsAvailable: false, lastUpdated: null, filter: "all", sort: "engagement" };

  /* ---------- per-post insights probe (A1 vs A3 conflict — verify live) ---------- */
  function insightsFromPayload(data) {
    if (!data || typeof data !== "object") return null;
    var arr = Array.isArray(data.insights) ? data.insights : (Array.isArray(data.data) ? data.data : null);
    if (!arr) return null;
    var out = {};
    arr.forEach(function (it) {
      if (!it || !it.name || !Array.isArray(it.values) || !it.values.length) return;
      var v = it.values[0] && it.values[0].value;
      if (typeof v === "number") out[it.name] = v;
    });
    return out;
  }
  function fetchOneInsight(id) {
    return apiFetch("/api/insights?media_id=" + encodeURIComponent(id) +
      "&metric=views,reach,likes,comments,shares,saves,total_interactions&period=lifetime")
      .then(function (r) {
        if (!r.res || !r.res.ok || !r.data || r.data.ok === false) return null;
        return insightsFromPayload(r.data);
      })
      .catch(function () { return null; });
  }
  function probeInsights(posts) {
    if (!posts.length) return Promise.resolve(false);
    return fetchOneInsight(posts[0].id).then(function (first) {
      if (!first || (first.views === undefined && first.reach === undefined)) return false;
      state.insights[posts[0].id] = first;
      var rest = posts.slice(1, INSIGHTS_CAP);
      var queue = Promise.resolve();
      rest.forEach(function (p) {
        queue = queue.then(function () {
          return fetchOneInsight(p.id).then(function (ins) { if (ins) state.insights[p.id] = ins; });
        });
      });
      return queue.then(function () { return true; });
    });
  }

  /* ---------- derived per-post metrics ---------- */
  function enrich(posts, now) {
    posts.forEach(function (p) {
      var ins = state.insights[p.id] || null;
      p._type = normType(p.media_type);
      p._eng = interactionsOf(p); /* likes + comments (always available) */
      p._views = ins ? num(ins.views) : null;
      p._reach = ins ? num(ins.reach) : null;
      p._shares = ins ? num(ins.shares) : null;
      p._saves = ins ? num(ins.saves) : null;
      p._totalInteractions = ins ? num(ins.total_interactions) : null;
      /* ER (A4 §2.4): (likes+comments+shares+saves)/reach when reach>0.
         Shares/saves missing -> post excluded from ER sample (A4). */
      if (p._reach !== null && p._reach > 0 && ins && num(ins.likes) !== null &&
          num(ins.comments) !== null && p._shares !== null && p._saves !== null) {
        p._er = (num(ins.likes) + num(ins.comments) + p._shares + p._saves) / p._reach;
      } else if (p._reach !== null && p._reach > 0 && p._totalInteractions !== null) {
        p._er = p._totalInteractions / p._reach;
      } else {
        p._er = null;
      }
      p._ageDays = ageDays(p.timestamp, now);
      p._viewsPerDay = (p._views !== null && p._ageDays !== null)
        ? p._views / Math.max(1, p._ageDays) : null;
      p._ist = istParts(p.timestamp);
    });
    /* Virality Score, A4 §2.1 verbatim:
       100 x (0.6 x ER/maxER + 0.4 x views-per-day/max views-per-day),
       each component capped at 1, maxima from the whole synced set.
       ER null AND views null -> score null. */
    var maxEr = null, maxVpd = null;
    posts.forEach(function (p) {
      if (p._er !== null) maxEr = maxEr === null ? p._er : Math.max(maxEr, p._er);
      if (p._viewsPerDay !== null) maxVpd = maxVpd === null ? p._viewsPerDay : Math.max(maxVpd, p._viewsPerDay);
    });
    posts.forEach(function (p) {
      if (p._er === null && p._views === null) { p._virality = null; return; }
      var a = (p._er !== null && maxEr) ? clamp01(p._er / maxEr) : 0;
      var b = (p._viewsPerDay !== null && maxVpd) ? clamp01(p._viewsPerDay / maxVpd) : 0;
      p._virality = Math.round(100 * (0.6 * a + 0.4 * b));
    });
    return posts;
  }

  /* ---------- renderers (createElement + textContent only) ---------- */
  function postLine(p) {
    var li = document.createElement("li");
    li.className = "b2-post";
    var a = document.createElement("a");
    a.className = "b2-post-link";
    a.href = p.permalink || "#";
    a.target = "_blank"; a.rel = "noopener";
    var thumb = (p.r2_thumbnail_url || p.thumbnail_url || p.media_url) || "";
    if (thumb) {
      var img = document.createElement("img");
      img.className = "b2-thumb"; img.src = thumb; img.loading = "lazy";
      img.alt = (p.caption || "").slice(0, 120);
      /* H-count: one retry, then hide the broken image (row keeps caption
         + counts; no white hole). Same rule as the main grid. */
      img.addEventListener("error", function onB2ThumbError() {
        if (!img.dataset.nvRetried) { img.dataset.nvRetried = "1"; img.src = thumb; }
        else { img.removeEventListener("error", onB2ThumbError); img.style.display = "none"; }
      });
      a.appendChild(img);
    }
    var body = document.createElement("div"); body.className = "b2-post-body";
    var cap = document.createElement("p"); cap.className = "b2-post-cap";
    setText(cap, (p.caption || "").trim() || "—");
    var meta = document.createElement("p"); meta.className = "b2-post-meta muted small";
    var bits = [];
    bits.push(p._type);
    if (p.timestamp) bits.push(new Date(p.timestamp).toLocaleDateString());
    bits.push("♥ " + fmtNum(p.like_count) + "  💬 " + fmtNum(p.comments_count));
    if (p._views !== null) bits.push("views " + fmtNum(p._views));
    if (p._er !== null) bits.push("ER " + (p._er * 100).toFixed(1) + "%");
    if (p._virality !== null) bits.push(tr("content.scoreLabel", { n: p._virality }));
    setText(meta, bits.join(" · "));
    body.appendChild(cap); body.appendChild(meta);
    a.appendChild(body);
    li.appendChild(a);
    return li;
  }
  function renderTop() {
    var list = el("b2TopList", rootEl); if (!list) return;
    list.innerHTML = "";
    var items = state.posts.filter(function (p) { return state.filter === "all" || p._type === state.filter; });
    items.sort(function (a, b) {
      var ka, kb;
      if (state.sort === "likes") { ka = num(a.like_count); kb = num(b.like_count); }
      else if (state.sort === "comments") { ka = num(a.comments_count); kb = num(b.comments_count); }
      else if (state.sort === "views") { ka = a._views; kb = b._views; }
      else if (state.sort === "er") { ka = a._er; kb = b._er; }
      else { ka = a._eng; kb = b._eng; }
      if (ka === null && kb === null) return 0;
      if (ka === null) return 1;
      if (kb === null) return -1;
      if (kb !== ka) return kb - ka;
      return (b._views || 0) - (a._views || 0); /* tie-break: views (A1 §3 (2) #5) */
    });
    items.slice(0, TOP_N).forEach(function (p) { list.appendChild(postLine(p)); });
    showNode(el("b2TopEmpty", rootEl), items.length === 0 && state.posts.length === 0);
  }
  /* MISSING-8 #34 pre-publish */
  /* Pre-publish virality check (A1 §2A): checklist score, max 89,
     benchmarked on the user's own published posts. A likelihood hint
     only — never a guarantee. Thin history (<5 usable posts) shows an
     honest "not enough history" state and no score. */
  var PREPUB_MAX = 89;
  var PREPUB_MIN_POSTS = 5;   /* thin-history cut-off */
  var PREPUB_MIN_SLICE = 3;   /* a benchmark slice needs >=3 posts */
  var PREPUB_CTA_RE = /\b(follow|comment|save|share|link in bio|dm|double tap|tag a friend)\b/i;
  var prepubWired = false, prepubTouched = false, prepubDefaults = false;
  function prepubTier(ratio, cuts, pts, reasons) {
    for (var i = 0; i < cuts.length; i++) {
      if (ratio >= cuts[i]) return { pts: pts[i], reason: reasons[i] };
    }
    return { pts: pts[pts.length - 1], reason: reasons[reasons.length - 1] };
  }
  function prepubHashtags(cap) {
    var m = String(cap || "").match(HASHTAG_RE);
    return m ? m.length : 0;
  }
  function prepubHashtagBucket(n) { return n === 0 ? 0 : n <= 5 ? 1 : n <= 10 ? 2 : 3; }
  function prepubCaptionBucket(len) { return len < 50 ? 0 : len <= 150 ? 1 : 2; }
  function renderPrePublish() {
    var card = el("b2PrePub", rootEl); if (!card) return;
    var fmtSel = el("b2PrePubFormat", rootEl);
    var slotSel = el("b2PrePubSlot", rootEl);
    var hashIn = el("b2PrePubHashtags", rootEl);
    var capIn = el("b2PrePubCaption", rootEl);
    var ctaIn = el("b2PrePubCta", rootEl);
    var empty = el("b2PrePubEmpty", rootEl);
    var results = el("b2PrePubResults", rootEl);
    var scoreEl = el("b2PrePubScore", rootEl);
    var benchEl = el("b2PrePubBenchmark", rootEl);
    var list = el("b2PrePubList", rootEl);
    if (!fmtSel || !slotSel || !hashIn || !capIn || !ctaIn || !empty || !results || !scoreEl || !benchEl || !list) return;
    /* 8 x 3-hour IST slot options, same labels as renderBestTime. */
    if (!slotSel.options.length) {
      for (var s = 0; s < SLOT_COUNT; s++) {
        var o = document.createElement("option");
        o.value = String(s); setText(o, slotLabel(s) + " IST");
        slotSel.appendChild(o);
      }
    }
    if (!prepubWired) {
      prepubWired = true;
      [fmtSel, slotSel, hashIn, capIn, ctaIn].forEach(function (c) {
        function touch() { prepubTouched = true; renderPrePublish(); }
        c.addEventListener("change", touch);
        c.addEventListener("input", touch);
      });
    }
    var usable = state.posts.filter(function (p) { return p._eng !== null; });
    var thin = usable.length < PREPUB_MIN_POSTS;
    showNode(empty, thin);
    showNode(results, !thin);
    if (thin) {
      setText(empty, tr("content.prePublish.notEnough") + " (" + tr("content.samplePosts", { n: usable.length }) + ")");
      return;
    }
    function medOf(arr) { return median(arr.map(function (p) { return p._eng; })); }
    var medAll = medOf(usable);
    /* Per-slice medians, all from the user's own published posts. */
    var byFmt = {};
    ["reel", "image", "carousel"].forEach(function (t) {
      var arr = usable.filter(function (p) { return p._type === t; });
      byFmt[t] = { n: arr.length, med: medOf(arr) };
    });
    var bySlot = [];
    for (var sl = 0; sl < SLOT_COUNT; sl++) {
      var inSlot = usable.filter(function (p) { return p._ist && p._ist.hour !== null && Math.floor(p._ist.hour / SLOT_HOURS) === sl; });
      bySlot.push({ n: inSlot.length, med: medOf(inSlot) });
    }
    var byHash = [0, 1, 2, 3].map(function (b) {
      var arr = usable.filter(function (p) { return prepubHashtagBucket(prepubHashtags(p.caption)) === b; });
      return { n: arr.length, med: medOf(arr) };
    });
    var byCap = [0, 1, 2].map(function (b) {
      var arr = usable.filter(function (p) { return prepubCaptionBucket((p.caption || "").trim().length) === b; });
      return { n: arr.length, med: medOf(arr) };
    });
    var ctaPosts = usable.filter(function (p) { return PREPUB_CTA_RE.test(p.caption || ""); });
    var noCtaPosts = usable.filter(function (p) { return !PREPUB_CTA_RE.test(p.caption || ""); });
    var ctaMed = medOf(ctaPosts), noCtaMed = medOf(noCtaPosts);
    /* First render: defaults from the user's own history (best format/slot,
       median hashtag count, median caption length). Never overwrites a
       choice the user already made. */
    if (!prepubTouched && !prepubDefaults) {
      prepubDefaults = true;
      var bestFmt = "reel", bestFmtMed = null;
      ["reel", "image", "carousel"].forEach(function (t) {
        if (byFmt[t].med !== null && (bestFmtMed === null || byFmt[t].med > bestFmtMed)) { bestFmtMed = byFmt[t].med; bestFmt = t; }
      });
      fmtSel.value = bestFmt;
      var bestSlot = 0, bestSlotMed = null;
      bySlot.forEach(function (x, i) {
        if (x.med !== null && (bestSlotMed === null || x.med > bestSlotMed)) { bestSlotMed = x.med; bestSlot = i; }
      });
      slotSel.value = String(bestSlot);
      var medHash = median(usable.map(function (p) { return prepubHashtags(p.caption); }));
      hashIn.value = String(Math.max(0, Math.min(30, Math.round(medHash === null ? 3 : medHash))));
      var medCap = median(usable.map(function (p) { return (p.caption || "").trim().length; }));
      capIn.value = String(Math.max(0, Math.round(medCap === null ? 100 : medCap)));
    }
    var items = [];
    /* 1. Format — max 22, vs the best format's median engagement. */
    var fmt = fmtSel.value || "reel";
    var bestFmtMedAll = null;
    ["reel", "image", "carousel"].forEach(function (t) {
      if (byFmt[t].med !== null) bestFmtMedAll = bestFmtMedAll === null ? byFmt[t].med : Math.max(bestFmtMedAll, byFmt[t].med);
    });
    var fmtItem = { label: "content.prePublish.itemFormat", max: 22, detail: null };
    if (byFmt[fmt].n < PREPUB_MIN_SLICE || byFmt[fmt].med === null || !bestFmtMedAll) {
      fmtItem.pts = 11; fmtItem.reason = "content.prePublish.reasonThin";
    } else {
      var ft = prepubTier(byFmt[fmt].med / bestFmtMedAll, [0.9, 0.7, 0.5], [22, 16, 10, 5],
        ["content.prePublish.reasonTop", "content.prePublish.reasonHigh", "content.prePublish.reasonMid", "content.prePublish.reasonLow"]);
      fmtItem.pts = ft.pts; fmtItem.reason = ft.reason;
      fmtItem.detail = tr("content.prePublish.reasonDetailBest", { n: fmtNum(byFmt[fmt].med), m: fmtNum(bestFmtMedAll) });
    }
    items.push(fmtItem);
    /* 2. Time slot — max 22, vs the best slot's median engagement. */
    var slot = parseInt(slotSel.value, 10); if (isNaN(slot) || slot < 0 || slot >= SLOT_COUNT) slot = 0;
    var bestSlotMedAll = null;
    bySlot.forEach(function (x) { if (x.med !== null) bestSlotMedAll = bestSlotMedAll === null ? x.med : Math.max(bestSlotMedAll, x.med); });
    var slotItem = { label: "content.prePublish.itemSlot", max: 22, detail: null };
    if (bySlot[slot].n < PREPUB_MIN_SLICE || bySlot[slot].med === null || !bestSlotMedAll) {
      slotItem.pts = 11; slotItem.reason = "content.prePublish.reasonThin";
    } else {
      var st = prepubTier(bySlot[slot].med / bestSlotMedAll, [0.9, 0.7, 0.5], [22, 16, 10, 5],
        ["content.prePublish.reasonTop", "content.prePublish.reasonHigh", "content.prePublish.reasonMid", "content.prePublish.reasonLow"]);
      slotItem.pts = st.pts; slotItem.reason = st.reason;
      slotItem.detail = tr("content.prePublish.reasonDetailBest", { n: fmtNum(bySlot[slot].med), m: fmtNum(bestSlotMedAll) });
    }
    items.push(slotItem);
    /* 3. Hashtags — max 15, bucket median vs overall median. */
    var hn = parseInt(hashIn.value, 10); if (isNaN(hn) || hn < 0) hn = 0; if (hn > 30) hn = 30;
    var hb = byHash[prepubHashtagBucket(hn)];
    var hashItem = { label: "content.prePublish.itemHashtags", max: 15, detail: null };
    if (hb.n < PREPUB_MIN_SLICE || hb.med === null || medAll === null) {
      hashItem.pts = 8; hashItem.reason = "content.prePublish.reasonThin";
    } else {
      var ht = prepubTier(hb.med / medAll, [1, 0.8, 0.6], [15, 11, 7, 4],
        ["content.prePublish.reasonAbove", "content.prePublish.reasonNear", "content.prePublish.reasonBelow", "content.prePublish.reasonWeak"]);
      hashItem.pts = ht.pts; hashItem.reason = ht.reason;
      hashItem.detail = tr("content.prePublish.reasonDetailOverall", { n: fmtNum(hb.med), m: fmtNum(medAll) });
    }
    items.push(hashItem);
    /* 4. Caption length — max 15, bucket median vs overall median. */
    var cl = parseInt(capIn.value, 10); if (isNaN(cl) || cl < 0) cl = 0;
    var cb = byCap[prepubCaptionBucket(cl)];
    var capItem = { label: "content.prePublish.itemCaption", max: 15, detail: null };
    if (cb.n < PREPUB_MIN_SLICE || cb.med === null || medAll === null) {
      capItem.pts = 8; capItem.reason = "content.prePublish.reasonThin";
    } else {
      var ct = prepubTier(cb.med / medAll, [1, 0.8, 0.6], [15, 11, 7, 4],
        ["content.prePublish.reasonAbove", "content.prePublish.reasonNear", "content.prePublish.reasonBelow", "content.prePublish.reasonWeak"]);
      capItem.pts = ct.pts; capItem.reason = ct.reason;
      capItem.detail = tr("content.prePublish.reasonDetailOverall", { n: fmtNum(cb.med), m: fmtNum(medAll) });
    }
    items.push(capItem);
    /* 5. Call to action — max 15. */
    var ctaItem = { label: "content.prePublish.itemCta", max: 15, detail: null };
    if (!ctaIn.checked) {
      ctaItem.pts = 0; ctaItem.reason = "content.prePublish.reasonCtaNo";
    } else if (ctaPosts.length < PREPUB_MIN_SLICE || ctaMed === null || noCtaMed === null) {
      ctaItem.pts = 8; ctaItem.reason = "content.prePublish.reasonThin";
    } else {
      var rt = prepubTier(ctaMed / noCtaMed, [1, 0.8], [15, 10, 6],
        ["content.prePublish.reasonCtaYes", "content.prePublish.reasonCtaFlat", "content.prePublish.reasonCtaFlat"]);
      ctaItem.pts = rt.pts; ctaItem.reason = rt.reason;
      ctaItem.detail = tr("content.prePublish.reasonDetailCta", { n: fmtNum(ctaMed), m: fmtNum(noCtaMed) });
    }
    items.push(ctaItem);
    /* Total is capped at 89 by construction (22+22+15+15+15); clamp anyway. */
    var total = items.reduce(function (s, it) { return s + it.pts; }, 0);
    total = Math.max(0, Math.min(PREPUB_MAX, total));
    setText(scoreEl, tr("content.prePublish.score", { n: total }));
    setText(benchEl, tr("content.prePublish.benchmark", { n: usable.length }));
    list.innerHTML = "";
    items.forEach(function (it) {
      var li = document.createElement("li"); li.className = "b2-prepub-item";
      var head = document.createElement("p");
      var strong = document.createElement("strong");
      setText(strong, tr(it.label) + " — " + it.pts + "/" + it.max);
      head.appendChild(strong);
      li.appendChild(head);
      var why = document.createElement("p"); why.className = "muted small";
      setText(why, tr(it.reason) + (it.detail ? " · " + it.detail : ""));
      li.appendChild(why);
      list.appendChild(li);
    });
  }
  function renderVirality() {
    var list = el("b2ViralityList", rootEl); if (!list) return;
    list.innerHTML = "";
    var scored = state.posts.filter(function (p) { return p._virality !== null; })
      .sort(function (a, b) { return b._virality - a._virality; }).slice(0, VIRALITY_N);
    scored.forEach(function (p) { list.appendChild(postLine(p)); });
    showNode(el("b2ViralityEmpty", rootEl), scored.length === 0);
  }
  /* MISSING-8 #3 ratios: median like/comment/share/save ratios (each count
     divided by reach, as a percentage) + Top 5 posts per ratio. Reach is the
     denominator for every ratio. Likes/comments come from /api/media
     (like_count/comments_count); shares/saves/reach come only from the
     per-post insights probe (state.insights -> _reach/_shares/_saves).
     No insights -> honest "Not yet available", never invented numbers. */
  function renderRatios() {
    var content = el("b2RatiosContent", rootEl);
    var empty = el("b2RatiosEmpty", rootEl);
    if (!content && !empty) return;
    var withReach = state.posts.filter(function (p) { return p._reach !== null && p._reach > 0; });
    var available = state.insightsAvailable && withReach.length > 0;
    showNode(empty, !available);
    if (!available) {
      if (empty) setText(empty, tr("content.ratiosUnavailable"));
      showNode(content, false);
      return;
    }
    showNode(content, true);
    var defs = [
      { medianId: "b2RatiosLikesMedian", nId: "b2RatiosLikesN", listId: "b2RatiosLikesList", emptyId: "b2RatiosLikesEmpty",
        value: function (p) { return num(p.like_count); } },
      { medianId: "b2RatiosCommentsMedian", nId: "b2RatiosCommentsN", listId: "b2RatiosCommentsList", emptyId: "b2RatiosCommentsEmpty",
        value: function (p) { return num(p.comments_count); } },
      { medianId: "b2RatiosSharesMedian", nId: "b2RatiosSharesN", listId: "b2RatiosSharesList", emptyId: "b2RatiosSharesEmpty",
        value: function (p) { return p._shares; } },
      { medianId: "b2RatiosSavesMedian", nId: "b2RatiosSavesN", listId: "b2RatiosSavesList", emptyId: "b2RatiosSavesEmpty",
        value: function (p) { return p._saves; } }
    ];
    defs.forEach(function (d) {
      var scored = [];
      withReach.forEach(function (p) {
        var v = d.value(p);
        if (v !== null) scored.push({ p: p, r: v / p._reach });
      });
      var med = median(scored.map(function (x) { return x.r; }));
      setText(el(d.medianId, rootEl), med === null ? "\u2014" : (med * 100).toFixed(1) + "%");
      setText(el(d.nId, rootEl), tr("content.ratiosSample", { n: scored.length }));
      var list = el(d.listId, rootEl);
      if (list) {
        list.innerHTML = "";
        scored.slice().sort(function (a, b) { return b.r - a.r; }).slice(0, 5)
          .forEach(function (x) { list.appendChild(postLine(x.p)); });
      }
      showNode(el(d.emptyId, rootEl), scored.length === 0);
    });
  }
  function renderReelsVsPosts() {
    var reels = state.posts.filter(function (p) { return p._type === "reel"; });
    var posts = state.posts.filter(function (p) { return p._type !== "reel" && p._type !== "story"; });
    function fill(prefix, arr) {
      setText(el(prefix + "Count", rootEl), fmtNum(arr.length));
      var views = arr.map(function (p) { return p._views; }).filter(function (v) { return v !== null; });
      setText(el(prefix + "TotalViews", rootEl), views.length ? fmtNum(views.reduce(function (s, v) { return s + v; }, 0)) : "—");
      setText(el(prefix + "AvgViews", rootEl), avg(views) === null ? "—" : fmtNum(Math.round(avg(views))));
      setText(el(prefix + "AvgEr", rootEl), avg(arr.map(function (p) { return p._er; })) === null ? "—" : (avg(arr.map(function (p) { return p._er; })) * 100).toFixed(1) + "%");
    }
    fill("b2Reels", reels); fill("b2Posts", posts);
    /* A4 §2.1: avg-views diff <5% -> equal; either avg missing -> insufficient_data. */
    var ra = avg(reels.map(function (p) { return p._views; }));
    var pa = avg(posts.map(function (p) { return p._views; }));
    var verdict;
    if (ra === null || pa === null) verdict = tr("content.verdictInsufficient");
    else {
      var base = Math.max(ra, pa);
      if (base === 0 || Math.abs(ra - pa) / base < 0.05) verdict = tr("content.verdictEqual");
      else verdict = ra > pa ? tr("content.verdictReelsHigher") : tr("content.verdictPostsHigher");
    }
    setText(el("b2ReelsPostsVerdict", rootEl), verdict);
  }
  /* MISSING-8 #52 best time per format */
  function ageBandPool52(posts) {
    var bands = {};
    posts.forEach(function (p) {
      var b = (p._ageDays === null || p._ageDays === undefined) ? "unknown"
        : p._ageDays <= 7 ? "0-7" : p._ageDays <= 30 ? "8-30" : p._ageDays <= 90 ? "31-90" : "90+";
      if (!bands[b]) bands[b] = [];
      bands[b].push(p);
    });
    var best = null;
    ["0-7", "8-30", "31-90", "90+", "unknown"].forEach(function (b) {
      if (bands[b] && (!best || bands[b].length > best.length)) best = bands[b];
    });
    return best || posts;
  }
  function renderBestTimePerFormat() {
    var body = el("b2BestFormatBody", rootEl); if (!body) return;
    body.innerHTML = "";
    var formats = [
      { type: "reel", labelKey: "content.bestFormat.reels" },
      { type: "image", labelKey: "content.bestFormat.photos" },
      { type: "carousel", labelKey: "content.bestFormat.carousel" }
    ];
    formats.forEach(function (f) {
      var usable = state.posts.filter(function (p) {
        return p._type === f.type && p._eng !== null && p._ist && p._ist.hour !== null;
      });
      var row = document.createElement("tr");
      function cell(v) { var td = document.createElement("td"); setText(td, v); row.appendChild(td); }
      cell(tr(f.labelKey));
      if (usable.length < 2) {
        var td = document.createElement("td"); td.colSpan = 3; td.className = "muted";
        setText(td, tr("content.bestFormat.notEnough") + " (" + tr("content.samplePosts", { n: usable.length }) + ")");
        row.appendChild(td);
        body.appendChild(row);
        return;
      }
      /* Age-normalised metric, per format (A1 section 2B): prefer median
         views/day (views already divided by age in enrich()); without
         per-post views, compare median engagement inside one age band
         only — the band holding the most posts of this format — so an
         older post does not win just for being older. The metric actually
         used is shown in the Median cell of each row. */
      var withVpd = usable.filter(function (p) { return p._viewsPerDay !== null; });
      var useVpd = withVpd.length >= 2;
      var pool = useVpd ? withVpd : ageBandPool52(usable);
      var slots = [];
      for (var s = 0; s < SLOT_COUNT; s++) {
        var inSlot = pool.filter(function (p) { return Math.floor(p._ist.hour / SLOT_HOURS) === s; });
        slots.push({ slot: s, n: inSlot.length, med: median(inSlot.map(function (p) { return useVpd ? p._viewsPerDay : p._eng; })) });
      }
      var ranked = slots.filter(function (x) { return x.med !== null; })
        .sort(function (a, b) { return b.med - a.med || b.n - a.n; }); /* tie -> more posts wins (A4) */
      if (!ranked.length) {
        var tdThin = document.createElement("td"); tdThin.colSpan = 3; tdThin.className = "muted";
        setText(tdThin, tr("content.bestFormat.notEnough") + " (" + tr("content.samplePosts", { n: usable.length }) + ")");
        row.appendChild(tdThin);
        body.appendChild(row);
        return;
      }
      var best = ranked[0];
      cell(slotLabel(best.slot) + " IST");
      cell(useVpd
        ? tr("content.bestFormat.metricVpd", { n: fmtNum(Math.round(best.med)) })
        : tr("content.bestFormat.metricEng", { n: fmtNum(Math.round(best.med)) }));
      cell(tr("content.samplePosts", { n: best.n }));
      body.appendChild(row);
    });
  }
  function renderBestTime() {
    var usable = state.posts.filter(function (p) { return p._eng !== null && p._ist && p._ist.hour !== null && p._ist.weekday !== null; });
    setText(el("b2SampleSize", rootEl), fmtNum(usable.length));
    var days = null;
    if (usable.length) {
      var ts = usable.map(function (p) { return new Date(p.timestamp).getTime(); }).filter(isFinite);
      if (ts.length) days = Math.max(1, Math.round((Math.max.apply(null, ts) - Math.min.apply(null, ts)) / 86400000) + 1);
    }
    setText(el("b2DaysOfData", rootEl), days === null ? "—" : tr("content.sampleDays", { n: days }));
    var conf = usable.length >= CONF_HIGH_AT ? tr("content.confHigh")
      : usable.length >= MIN_SAMPLE_BEST_TIME ? tr("content.confMedium") : tr("content.confLow");
    setText(el("b2Confidence", rootEl), usable.length ? conf : "—");
    var notEnough = usable.length < MIN_SAMPLE_BEST_TIME;
    showNode(el("b2BestTimeEmpty", rootEl), notEnough);
    if (notEnough) {
      setText(el("b2BestTimeEmpty", rootEl),
        tr("content.stateNotEnoughPosts") + " (" + tr("content.samplePosts", { n: usable.length }) + ")");
    }
    showNode(el("b2BestTimeResults", rootEl), !notEnough);
    if (notEnough) return;
    /* 8 x 3-hour IST slots; slot score = MEDIAN engagement (A4 §2.4).
       Engagement-based here (likes+comments) — labelled in the markup. */
    var slots = [];
    for (var s = 0; s < SLOT_COUNT; s++) {
      var inSlot = usable.filter(function (p) { return Math.floor(p._ist.hour / SLOT_HOURS) === s; });
      slots.push({ slot: s, n: inSlot.length, med: median(inSlot.map(function (p) { return p._eng; })) });
    }
    var ranked = slots.filter(function (x) { return x.med !== null; })
      .sort(function (a, b) { return b.med - a.med || b.n - a.n; }); /* tie -> more posts wins (A4) */
    var best3 = ranked.slice(0, 3).map(function (x) { return slotLabel(x.slot) + " (" + tr("content.engLabel", { n: fmtNum(x.med) }) + ")"; });
    setText(el("b2BestSlots", rootEl), best3.join(", ") || "—");
    setText(el("b2WorstSlot", rootEl), ranked.length > 1
      ? slotLabel(ranked[ranked.length - 1].slot) + " (" + tr("content.engLabel", { n: fmtNum(ranked[ranked.length - 1].med) }) + ")" : "—");
    /* Best weekday + best hour (>=3 posts per hour, A4 §2.4). */
    var byDay = WEEKDAYS_EN.map(function (_, d) {
      var inDay = usable.filter(function (p) { return p._ist.weekday === d; });
      return { day: d, n: inDay.length, med: median(inDay.map(function (p) { return p._eng; })) };
    });
    var bestDay = byDay.filter(function (x) { return x.med !== null; }).sort(function (a, b) { return b.med - a.med || b.n - a.n; })[0];
    setText(el("b2BestWeekday", rootEl), bestDay ? weekdayName(bestDay.day) + " (" + tr("content.engLabel", { n: fmtNum(bestDay.med) }) + ")" : "—");
    var byHour = [];
    for (var h = 0; h < 24; h++) {
      var inHour = usable.filter(function (p) { return p._ist.hour === h; });
      if (inHour.length >= 3) byHour.push({ hour: h, n: inHour.length, med: median(inHour.map(function (p) { return p._eng; })) });
    }
    byHour.sort(function (a, b) { return b.med - a.med || b.n - a.n; });
    setText(el("b2BestHour", rootEl), byHour.length ? byHour[0].hour + ":00 IST (" + tr("content.engLabel", { n: fmtNum(byHour[0].med) }) + ")" : "—");
    /* Hour x weekday heatmap: median engagement per cell; empty -> "—" (never 0). */
    var body = el("b2HeatmapBody", rootEl);
    if (body) {
      body.innerHTML = "";
      for (var d = 0; d < 7; d++) {
        var trEl = document.createElement("tr");
        var th = document.createElement("th"); th.scope = "row"; setText(th, weekdayName(d));
        trEl.appendChild(th);
        for (var sl = 0; sl < SLOT_COUNT; sl++) {
          (function (dd, ss) {
            var cellPosts = usable.filter(function (p) { return p._ist.weekday === dd && Math.floor(p._ist.hour / SLOT_HOURS) === ss; });
            var td = document.createElement("td");
            var m = median(cellPosts.map(function (p) { return p._eng; }));
            setText(td, m === null ? "—" : fmtNum(m));
            if (m !== null) td.title = cellPosts.length + " posts";
            trEl.appendChild(td);
          })(d, sl);
        }
        body.appendChild(trEl);
      }
    }
    /* Weekday breakdown (A4 §2.4 / Feature 29): median ER primary — ER is
       unavailable, so median engagement is shown and labelled as such;
       rank only when sample >= 10 (here always true in this branch). */
    var wbody = el("b2WeekdayBody", rootEl);
    if (wbody) {
      wbody.innerHTML = "";
      var rankedDays = byDay.slice().sort(function (a, b) {
        if (a.med === null && b.med === null) return 0;
        if (a.med === null) return 1; if (b.med === null) return -1;
        return b.med - a.med;
      });
      rankedDays.forEach(function (x, i) {
        var row = document.createElement("tr");
        function cell(v) { var td = document.createElement("td"); setText(td, v); row.appendChild(td); }
        var inDay = usable.filter(function (p) { return p._ist.weekday === x.day; });
        var best = inDay.slice().sort(function (a, b) { return (b._eng || 0) - (a._eng || 0); })[0];
        cell(weekdayName(x.day));
        cell(x.med === null ? "—" : fmtNum(x.med));
        var aEng = avg(inDay.map(function (p) { return p._eng; }));
        cell(aEng === null ? "—" : fmtNum(Math.round(aEng)));
        var aL = avg(inDay.map(function (p) { return num(p.like_count); }));
        cell(aL === null ? "—" : fmtNum(Math.round(aL)));
        var aC = avg(inDay.map(function (p) { return num(p.comments_count); }));
        cell(aC === null ? "—" : fmtNum(Math.round(aC)));
        cell(best ? ((best.caption || "").trim().slice(0, 40) || "—") : "—");
        cell(x.med === null ? "—" : String(i + 1));
        wbody.appendChild(row);
      });
    }
  }
  function extractHashtags(caption) {
    var out = new Set();
    if (!caption) return out;
    var m;
    HASHTAG_RE.lastIndex = 0;
    while ((m = HASHTAG_RE.exec(caption)) !== null) out.add(m[1].toLowerCase());
    return out;
  }
  /* MISSING-8 #28 caption drafts (A1 §2A, §3(2)): template-based drafts
     only — never posted. Sources, in order: (1) your own best captions
     (highest _eng, then _er), (2) the SHARED template store also used by
     B3 comments — localStorage key "nv-comments-templates", read-only here
     (B3 owns adding/removing; no new store, no seeded templates), (3) your
     best caption words + hashtags, ranked by average engagement. No AI
     claim: these are fixed hook patterns filled with your own words. */
  var CAPTION_DRAFTS_MAX = 5;
  var CAPTION_LS_TEMPLATES = "nv-comments-templates"; /* shared with B3 */
  function readSharedCaptionTemplates() {
    try {
      if (typeof window === "undefined" || !window.localStorage) return [];
      var raw = window.localStorage.getItem(CAPTION_LS_TEMPLATES);
      if (!raw) return [];
      var arr = JSON.parse(raw);
      if (!Array.isArray(arr)) return [];
      return arr.filter(function (tpl) {
        return tpl && tpl.enabled !== false && typeof tpl.reply === "string" && tpl.reply.trim() !== "";
      }).sort(function (a, b) {
        return ((a.priority || 0) - (b.priority || 0)) ||
          (String(a.id || "") < String(b.id || "") ? -1 : 1);
      });
    } catch (e) { return []; }
  }
  function captionHook(caption) {
    if (!caption) return "";
    var lines = String(caption).split(/\r?\n/);
    for (var i = 0; i < Math.min(lines.length, 3); i++) {
      var line = lines[i].replace(/https?:\/\/\S+/g, " ")
        .replace(/#[\p{L}\p{N}_]+/gu, " ").replace(/\s+/g, " ").trim();
      if (line) return line.slice(0, 120);
    }
    return "";
  }
  function topCaptionHashtags() {
    var map = {};
    state.posts.forEach(function (p) {
      extractHashtags(p.caption).forEach(function (tag) {
        if (!map[tag]) map[tag] = [];
        map[tag].push(p);
      });
    });
    return Object.keys(map).map(function (tag) {
      var ps = map[tag];
      return { tag: tag, avgEng: avg(ps.map(function (p) { return p._eng; })) };
    }).sort(function (a, b) { return (b.avgEng || 0) - (a.avgEng || 0); })
      .slice(0, 3).map(function (x) { return "#" + x.tag; });
  }
  function topCaptionWords() {
    var map = {};
    state.posts.forEach(function (p) {
      tokenizeCaption(p.caption).forEach(function (w) {
        if (!map[w]) map[w] = [];
        map[w].push(p);
      });
    });
    return Object.keys(map).map(function (w) {
      var ps = map[w];
      return { word: w, avgEng: avg(ps.map(function (p) { return p._eng; })) };
    }).sort(function (a, b) { return (b.avgEng || 0) - (a.avgEng || 0); })
      .slice(0, 3).map(function (x) { return x.word; });
  }
  function copyDraftText(text, btn, statusNode) {
    function done(ok) {
      if (ok) {
        setText(btn, tr("content.captionDrafts.copied"));
        btn.classList.add("is-copied");
        if (statusNode) setText(statusNode, tr("content.captionDrafts.copied"));
        setTimeout(function () {
          setText(btn, tr("content.captionDrafts.copy"));
          btn.classList.remove("is-copied");
        }, 2000);
      } else if (statusNode) {
        setText(statusNode, tr("content.captionDrafts.copyFailed"));
      }
    }
    try {
      if (typeof navigator !== "undefined" && navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(text).then(function () { done(true); }, function () { done(false); });
      } else {
        var ta = document.createElement("textarea");
        ta.value = text;
        ta.setAttribute("readonly", "");
        ta.style.position = "fixed";
        ta.style.opacity = "0";
        document.body.appendChild(ta);
        ta.select();
        var ok = false;
        try { ok = document.execCommand("copy"); } catch (e) { ok = false; }
        document.body.removeChild(ta);
        done(ok);
      }
    } catch (e) { done(false); }
  }
  function renderCaptionDrafts() {
    var list = el("b2CaptionList", rootEl); if (!list) return;
    list.innerHTML = "";
    var empty = el("b2CaptionEmpty", rootEl);
    var tplNote = el("b2CaptionTemplates", rootEl);
    var statusNode = el("b2CaptionStatus", rootEl);
    if (statusNode) setText(statusNode, "");
    var templates = readSharedCaptionTemplates();
    if (tplNote) {
      if (templates.length) {
        setText(tplNote, tr("content.captionDrafts.templatesCount", { n: templates.length }));
        showNode(tplNote, true);
      } else showNode(tplNote, false);
    }
    var ranked = state.posts.filter(function (p) {
      return p.caption && String(p.caption).trim() !== "";
    }).slice().sort(function (a, b) {
      return (b._eng || 0) - (a._eng || 0) || (b._er || 0) - (a._er || 0);
    });
    var tags = topCaptionHashtags();
    var tagLine = tags.join(" ");
    var words = topCaptionWords();
    var drafts = [];
    function withTags(text) {
      if (!tagLine) return text;
      if (text.toLowerCase().indexOf(tagLine.toLowerCase()) !== -1) return text;
      return text + "\n" + tagLine;
    }
    function pushDraft(text, sourceKey) {
      var t = (text || "").trim();
      if (!t) return;
      if (drafts.some(function (d) { return d.text === t; })) return;
      drafts.push({ text: t, sourceKey: sourceKey });
    }
    if (ranked.length) pushDraft(withTags(captionHook(ranked[0].caption)), "content.captionDrafts.fromBest");
    templates.slice(0, 2).forEach(function (tpl) {
      pushDraft(withTags(String(tpl.reply).trim().slice(0, 200)), "content.captionDrafts.fromTemplate");
    });
    if (words.length) {
      pushDraft(withTags(tr("content.captionDrafts.patternQuestion", { word: words[0] })),
        "content.captionDrafts.fromWords");
      pushDraft(withTags(tr("content.captionDrafts.patternNew", { words: words.slice(0, 3).join(" ") })),
        "content.captionDrafts.fromWords");
    }
    if (ranked.length > 1) pushDraft(withTags(captionHook(ranked[1].caption)), "content.captionDrafts.fromBest");
    if (!drafts.length && tagLine) pushDraft(tagLine, "content.captionDrafts.fromBest");
    drafts = drafts.slice(0, CAPTION_DRAFTS_MAX);
    showNode(empty, drafts.length === 0);
    if (!drafts.length) setText(empty, tr("content.captionDrafts.empty"));
    drafts.forEach(function (d) {
      var li = document.createElement("li");
      li.className = "b2-caption-item";
      var text = document.createElement("p");
      text.className = "b2-caption-text";
      setText(text, d.text);
      var meta = document.createElement("div");
      meta.className = "b2-caption-meta";
      var src = document.createElement("span");
      src.className = "muted small";
      setText(src, tr(d.sourceKey));
      var btn = document.createElement("button");
      btn.type = "button";
      btn.className = "b2-caption-copy";
      setText(btn, tr("content.captionDrafts.copy"));
      btn.addEventListener("click", function () { copyDraftText(d.text, btn, statusNode); });
      meta.appendChild(src);
      meta.appendChild(btn);
      li.appendChild(text);
      li.appendChild(meta);
      list.appendChild(li);
    });
  }
  function renderHashtags() {
    setText(el("b2HashtagQuota", rootEl), tr("content.hashtagQuotaUsed"));
    var list = el("b2HashtagList", rootEl); if (!list) return;
    list.innerHTML = "";
    var map = {};
    state.posts.forEach(function (p) {
      extractHashtags(p.caption).forEach(function (tag) {
        if (!map[tag]) map[tag] = [];
        map[tag].push(p);
      });
    });
    var tags = Object.keys(map).map(function (tag) {
      var ps = map[tag];
      return {
        tag: tag, n: ps.length,
        avgLikes: avg(ps.map(function (p) { return num(p.like_count); })),
        avgComments: avg(ps.map(function (p) { return num(p.comments_count); })),
        avgEng: avg(ps.map(function (p) { return p._eng; })),
        /* Tag avg ER (A4 §2.5: sum interactions / sum reach, reach>0 only)
           is null without per-post reach — shown as "—", never computed. */
        avgEr: null,
        best: ps.slice().sort(function (a, b) { return (b._eng || 0) - (a._eng || 0); })[0]
      };
    }).sort(function (a, b) { return b.avgEng - a.avgEng || b.n - a.n; }).slice(0, HASHTAG_N);
    tags.forEach(function (tg) {
      var li = document.createElement("li"); li.className = "b2-row";
      var main = document.createElement("div");
      var name = document.createElement("strong"); setText(name, "#" + tg.tag);
      var meta = document.createElement("p"); meta.className = "muted small";
      setText(meta, tg.n + " posts · avg likes " + fmtNum(tg.avgLikes === null ? null : Math.round(tg.avgLikes)) +
        " · avg comments " + fmtNum(tg.avgComments === null ? null : Math.round(tg.avgComments)) +
        " · avg engagement " + fmtNum(tg.avgEng === null ? null : Math.round(tg.avgEng)) +
        " · avg ER " + (tg.avgEr === null ? "—" : (tg.avgEr * 100).toFixed(1) + "%"));
      main.appendChild(name); main.appendChild(meta);
      li.appendChild(main);
      list.appendChild(li);
    });
    showNode(el("b2HashtagEmpty", rootEl), tags.length === 0);
  }
  function tokenizeCaption(caption) {
    var out = new Set();
    if (!caption) return out;
    var text = caption.replace(/#[\p{L}\p{N}_]+/gu, " ").replace(/https?:\/\/\S+/g, " ");
    text.split(/[^\p{L}\p{N}]+/u).forEach(function (tok) {
      if (!tok || tok.length < 2) return;
      if (/^\d+$/.test(tok)) return;
      var low = tok.toLowerCase();
      if (STOP_EN.has(low) || STOP_BN.has(tok)) return;
      out.add(low);
    });
    return out;
  }
  /* MISSING-8 #37 consistency: Posting consistency — posts per IST week
     (Monday-start) over the last 8 weeks + a 0–100 score.
     Score = weeks with >=1 post / weeks shown x 100 (labelled in the UI).
     No snapshot history is needed: only the post timestamp series.
     Weeks before the earliest synced post are not shown — no guessing —
     and the UI labels how many weeks of data exist. No posts at all ->
     "Not yet synced". textContent / createElement only. */
  function renderConsistency() {
    var body = el("b2ConsistencyBody", rootEl);
    if (!body) return;
    var table = el("b2ConsistencyTable", rootEl);
    var scoreEl = el("b2ConsistencyScore", rootEl);
    var weeksEl = el("b2ConsistencyWeeks", rootEl);
    var emptyEl = el("b2ConsistencyEmpty", rootEl);
    var dated = state.posts.filter(function (p) {
      return p && p.timestamp && !isNaN(new Date(p.timestamp).getTime());
    });
    body.innerHTML = "";
    if (!dated.length) {
      setText(scoreEl, "—");
      setText(weeksEl, "");
      showNode(table, false);
      showNode(emptyEl, true);
      return;
    }
    showNode(table, true);
    showNode(emptyEl, false);
    /* IST calendar date of a timestamp: shift +5:30, read the UTC parts. */
    var IST_MS = 5.5 * 3600000;
    var DAY_MS = 86400000;
    function mondayKey(ts) {
      var s = new Date(new Date(ts).getTime() + IST_MS);
      var back = (s.getUTCDay() + 6) % 7; /* days back to Monday */
      return Date.UTC(s.getUTCFullYear(), s.getUTCMonth(), s.getUTCDate() - back);
    }
    function weekLabel(mondayUtc) {
      var d = new Date(mondayUtc);
      var opts = { day: "numeric", month: "short", timeZone: "UTC" };
      if (d.getUTCFullYear() !== new Date(Date.now() + IST_MS).getUTCFullYear()) opts.year = "numeric";
      return d.toLocaleDateString("en-GB", opts);
    }
    var thisMonday = mondayKey(Date.now());
    var counts = {};
    var earliest = null;
    dated.forEach(function (p) {
      var k = mondayKey(p.timestamp);
      if (k > thisMonday) k = thisMonday; /* future-dated post -> current week */
      counts[k] = (counts[k] || 0) + 1;
      if (earliest === null || k < earliest) earliest = k;
    });
    var weeks = [];
    for (var i = 7; i >= 0; i--) weeks.push(thisMonday - i * 7 * DAY_MS);
    weeks = weeks.filter(function (w) { return w >= earliest; });
    var active = weeks.filter(function (w) { return (counts[w] || 0) > 0; }).length;
    var score = weeks.length ? Math.round((active / weeks.length) * 100) : 0;
    setText(scoreEl, score + " / 100");
    setText(weeksEl, tr("content.consistency.weeksOfData", { n: weeks.length }));
    var max = 0;
    weeks.forEach(function (w) { if ((counts[w] || 0) > max) max = counts[w]; });
    weeks.forEach(function (w) {
      var n = counts[w] || 0;
      var row = document.createElement("tr");
      var weekCell = document.createElement("td");
      setText(weekCell, weekLabel(w));
      row.appendChild(weekCell);
      var countCell = document.createElement("td");
      setText(countCell, String(n));
      row.appendChild(countCell);
      var barCell = document.createElement("td");
      var bar = document.createElement("div");
      bar.className = "b2-consistency-bar";
      var fill = document.createElement("div");
      fill.className = "b2-consistency-fill";
      fill.style.width = (max > 0 ? Math.round((n / max) * 100) : 0) + "%";
      bar.appendChild(fill);
      barCell.appendChild(bar);
      row.appendChild(barCell);
      body.appendChild(row);
    });
  }
  function renderWords() {
    var list = el("b2WordList", rootEl); if (!list) return;
    list.innerHTML = "";
    var map = {};
    state.posts.forEach(function (p) {
      tokenizeCaption(p.caption).forEach(function (w) {
        if (!map[w]) map[w] = [];
        map[w].push(p);
      });
    });
    var words = Object.keys(map).map(function (w) {
      var ps = map[w];
      return {
        word: w, n: ps.length,
        avgEng: avg(ps.map(function (p) { return p._eng; })),
        avgLikes: avg(ps.map(function (p) { return num(p.like_count); })),
        avgComments: avg(ps.map(function (p) { return num(p.comments_count); })),
        best: ps.slice().sort(function (a, b) { return (b._eng || 0) - (a._eng || 0); })[0]
      };
    }).sort(function (a, b) { return (b.avgEng || 0) - (a.avgEng || 0) || b.n - a.n; }).slice(0, WORD_N);
    words.forEach(function (wd) {
      var li = document.createElement("li"); li.className = "b2-row";
      var main = document.createElement("div");
      var name = document.createElement("strong"); setText(name, wd.word);
      var meta = document.createElement("p"); meta.className = "muted small";
      setText(meta, wd.n + " posts · avg engagement " + fmtNum(wd.avgEng === null ? null : Math.round(wd.avgEng)) +
        " · avg likes " + fmtNum(wd.avgLikes === null ? null : Math.round(wd.avgLikes)) +
        " · avg comments " + fmtNum(wd.avgComments === null ? null : Math.round(wd.avgComments)));
      main.appendChild(name); main.appendChild(meta);
      li.appendChild(main);
      list.appendChild(li);
    });
    showNode(el("b2WordEmpty", rootEl), words.length === 0);
  }
  /* MISSING-8 #56 hashtag count */
  var TAGCOUNT_BUCKETS = [
    { key: "tagCount.bucket0", min: 0, max: 0 },
    { key: "tagCount.bucket1", min: 1, max: 3 },
    { key: "tagCount.bucket2", min: 4, max: 6 },
    { key: "tagCount.bucket3", min: 7, max: 10 },
    { key: "tagCount.bucket4", min: 11, max: Infinity }
  ];
  function renderHashtagCount() {
    var body = el("b2TagCountBody", rootEl); if (!body) return;
    body.innerHTML = "";
    var posts = state.posts;
    var noInsights = !state.insightsAvailable;
    showNode(el("b2TagCountEmpty", rootEl), posts.length === 0);
    showNode(el("b2TagCountUnavailable", rootEl), posts.length > 0 && noInsights);
    showNode(el("b2TagCountWrap", rootEl), posts.length > 0 && !noInsights);
    showNode(el("b2TagCountBest", rootEl), posts.length > 0 && !noInsights);
    if (!posts.length || noInsights) return;
    /* Buckets by hashtag count in the caption (same extraction as
       renderHashtags — extractHashtags, incl. Bengali script). A bucket
       with <2 posts shows "Not enough data" — never a median of one post. */
    var buckets = TAGCOUNT_BUCKETS.map(function (b) {
      var ps = posts.filter(function (p) {
        var n = extractHashtags(p.caption).size;
        return n >= b.min && n <= b.max;
      });
      return {
        label: tr("content." + b.key), n: ps.length,
        medReach: median(ps.map(function (p) { return p._reach; })),
        medEr: median(ps.map(function (p) { return p._er; }))
      };
    });
    /* Best bucket: >=2 posts, highest median ER; median reach breaks ties. */
    var best = null;
    buckets.forEach(function (bk) {
      if (bk.n < 2 || bk.medEr === null) return;
      if (!best || bk.medEr > best.medEr ||
          (bk.medEr === best.medEr && (bk.medReach || 0) > (best.medReach || 0))) best = bk;
    });
    buckets.forEach(function (bk) {
      var row = document.createElement("tr");
      if (bk === best) row.className = "b2-tagcount-best";
      var tdB = document.createElement("td"); setText(tdB, bk.label);
      var tdN = document.createElement("td"); setText(tdN, fmtNum(bk.n));
      var tdR = document.createElement("td");
      var tdE = document.createElement("td");
      if (bk.n < 2) {
        setText(tdR, tr("content.tagCount.thin"));
        setText(tdE, tr("content.tagCount.thin"));
      } else {
        setText(tdR, bk.medReach === null ? "—" : fmtNum(Math.round(bk.medReach)));
        setText(tdE, bk.medEr === null ? "—" : (bk.medEr * 100).toFixed(1) + "%");
      }
      row.appendChild(tdB); row.appendChild(tdN); row.appendChild(tdR); row.appendChild(tdE);
      body.appendChild(row);
    });
    var bestEl = el("b2TagCountBest", rootEl);
    if (bestEl) {
      setText(bestEl, best
        ? tr("content.tagCount.best", { bucket: best.label, er: (best.medEr * 100).toFixed(1) + "%" })
        : tr("content.tagCount.bestNone"));
    }
  }
  function renderNiches() {
    var list = el("b2NicheList", rootEl); if (!list) return;
    list.innerHTML = "";
    var accountMed = median(state.posts.map(function (p) { return p._eng; }));
    /* A4 §2.6: split by format; a hashtag/caption-word in >=3 posts is its
       own niche; otherwise the format group itself is the niche, named with
       its most frequent theme (>=2 posts), top 3 themes as proof. */
    var byFormat = {};
    state.posts.forEach(function (p) {
      if (!byFormat[p._type]) byFormat[p._type] = [];
      byFormat[p._type].push(p);
    });
    var niches = [];
    Object.keys(byFormat).forEach(function (format) {
      var ps = byFormat[format];
      var themes = {}; /* "#tag" or "word" -> posts */
      ps.forEach(function (p) {
        extractHashtags(p.caption).forEach(function (tg) {
          var k = "#" + tg; if (!themes[k]) themes[k] = []; themes[k].push(p);
        });
        tokenizeCaption(p.caption).forEach(function (w) {
          if (!themes[w]) themes[w] = []; themes[w].push(p);
        });
      });
      var used = new Set();
      Object.keys(themes).forEach(function (k) {
        if (themes[k].length >= NICHE_MIN_POSTS) {
          niches.push({ name: format + " · " + k, posts: themes[k], proof: null });
          themes[k].forEach(function (p) { used.add(p.id); });
        }
      });
      var rest = ps.filter(function (p) { return !used.has(p.id); });
      if (rest.length) {
        var topThemes = Object.keys(themes)
          .map(function (k) { return { k: k, n: themes[k].length }; })
          .filter(function (x) { return x.n >= 2; })
          .sort(function (a, b) { return b.n - a.n; }).slice(0, 3);
        var name = format + (topThemes.length ? " · " + topThemes.map(function (x) { return x.k; }).join(", ") : "");
        niches.push({ name: name, posts: rest, proof: topThemes });
      }
    });
    var ranked = niches.map(function (nc) {
      var med = median(nc.posts.map(function (p) { return p._eng; }));
      return {
        name: nc.name, posts: nc.posts, med: med,
        /* A4: vs_account_avg = cluster median - account median. ER-based in
           A4; engagement-based here (same shape, honest unit in the label). */
        vs: (med !== null && accountMed !== null) ? med - accountMed : null,
        best: nc.posts.slice().sort(function (a, b) { return (b._eng || 0) - (a._eng || 0); })[0]
      };
    }).sort(function (a, b) {
      if (a.med === null && b.med === null) return 0;
      if (a.med === null) return 1; if (b.med === null) return -1;
      return b.med - a.med || b.posts.length - a.posts.length;
    }).slice(0, NICHE_N);
    ranked.forEach(function (nc) {
      var li = document.createElement("li"); li.className = "b2-row";
      var main = document.createElement("div");
      var name = document.createElement("strong"); setText(name, nc.name);
      var meta = document.createElement("p"); meta.className = "muted small";
      var vsTxt = nc.vs === null ? "—" : (nc.vs >= 0 ? "+" : "") + fmtNum(Math.round(nc.vs));
      setText(meta, tr("content.postsInNiche", { n: nc.posts.length }) +
        " · median engagement " + fmtNum(nc.med === null ? null : Math.round(nc.med)) +
        " · vs account " + vsTxt + " · " + tr("content.trendNone"));
      main.appendChild(name); main.appendChild(meta);
      li.appendChild(main);
      list.appendChild(li);
    });
    showNode(el("b2NicheEmpty", rootEl), ranked.length === 0);
  }
  /* MISSING-8 #66 caption length */
  /* Caption Length & CTA Effectiveness (A1 §2B): length buckets + CTA
     keyword guess, saved data only. A bucket/group with < 2 posts shows
     "Not enough data" instead of a median. The metric is median ER when
     any post has ER, otherwise median engagement (likes + comments).
     Caption length is in characters, hashtags included. */
  var CAPTION_LEN_BUCKETS = [
    { key: "short", min: 0, max: 49 },
    { key: "medium", min: 50, max: 150 },
    { key: "long", min: 151, max: Infinity }
  ];
  /* CTA keyword guess only — never a certainty (labelled in the UI). */
  var CTA_KEYWORDS = ["link in bio", "comment", "share", "save", "follow", "dm", "link"];
  var CTA_RE = /\b(link in bio|comment|share|save|follow|dm|link)\b/;
  function renderCaptionLength() {
    var list = el("b2CaptionLenList", rootEl);
    var ctaList = el("b2CaptionLenCtaList", rootEl);
    if (!list || !ctaList) return;
    list.innerHTML = ""; ctaList.innerHTML = "";
    var posts = state.posts || [];
    var useEr = posts.some(function (p) { return p._er !== null; });
    var metricNode = el("b2CaptionLenMetric", rootEl);
    if (metricNode) setText(metricNode, tr(useEr ? "content.captionLength.metricEr" : "content.captionLength.metricEng"));
    var thin = tr("content.captionLength.notEnough");
    function medOf(ps) {
      return median(ps.map(function (p) { return useEr ? p._er : p._eng; }));
    }
    function fmtMed(v) {
      if (v === null) return "—";
      return useEr ? (v * 100).toFixed(1) + "%" : fmtNum(Math.round(v));
    }
    function row(label, ps) {
      var li = document.createElement("li"); li.className = "b2-row";
      var main = document.createElement("div");
      var name = document.createElement("strong"); setText(name, label);
      var meta = document.createElement("p"); meta.className = "muted small";
      setText(meta, tr("content.captionLength.posts", { n: ps.length }) + " · " +
        tr("content.captionLength.medianLabel") + " " + (ps.length < 2 ? thin : fmtMed(medOf(ps))));
      main.appendChild(name); main.appendChild(meta);
      li.appendChild(main);
      return li;
    }
    CAPTION_LEN_BUCKETS.forEach(function (b) {
      var ps = posts.filter(function (p) {
        var len = (p.caption || "").length;
        return len >= b.min && len <= b.max;
      });
      list.appendChild(row(tr("content.captionLength.bucket." + b.key), ps));
    });
    var withCta = posts.filter(function (p) { return CTA_RE.test((p.caption || "").toLowerCase()); });
    var withoutCta = posts.filter(function (p) { return !CTA_RE.test((p.caption || "").toLowerCase()); });
    ctaList.appendChild(row(tr("content.captionLength.ctaWith"), withCta));
    ctaList.appendChild(row(tr("content.captionLength.ctaWithout"), withoutCta));
    showNode(el("b2CaptionLenEmpty", rootEl), posts.length === 0);
  }
  function renderStories() {
    var list = el("b2StoryList", rootEl);
    var text = el("b2StoryText", rootEl);
    var stories = state.posts.filter(function (p) { return p._type === "story"; });
    if (list) list.innerHTML = "";
    if (!stories.length) {
      if (text) setText(text, tr("content.storyUnavailable"));
      return;
    }
    /* A4 §2.2: past 24h -> expired:true, every metric null — never shown. */
    var now = Date.now();
    stories.forEach(function (p) {
      var expired = (now - new Date(p.timestamp).getTime()) > 24 * 3600000;
      var li = document.createElement("li"); li.className = "b2-row";
      var main = document.createElement("div");
      var name = document.createElement("strong");
      setText(name, (p.caption || "Story").trim().slice(0, 60) || "Story");
      var meta = document.createElement("p"); meta.className = "muted small";
      setText(meta, expired ? tr("content.storyExpired") : "views — · reach —");
      main.appendChild(name); main.appendChild(meta);
      li.appendChild(main);
      if (list) list.appendChild(li);
    });
    if (text) setText(text, tr("content.storyUnavailable"));
  }
  /* B2-NEW — 8 new content features, all client-side from the enriched
     posts (GET /api/media + per-media insights). Medians use >=2 posts
     per group; a single post never makes a median. ER is
     (likes+comments+shares+saves)/reach from per-post insights. */
  function b2nPct1(er) { return er === null ? "\u2014" : (er * 100).toFixed(1) + "%"; }
  function b2nHasHashtag(p) { return extractHashtags(p.caption).size > 0; }
  function b2nHasMention(p) { return /@[A-Za-z0-9._]{1,30}/.test(p.caption || ""); }
  function b2nHasEmoji(p) {
    var c = p.caption || "";
    try { return /\p{Extended_Pictographic}/u.test(c); }
    catch (e) {
      return Array.from(c).some(function (ch) { return ch.codePointAt(0) > 0x2000; });
    }
  }
  function b2nErRow(label, posts) {
    var row = document.createElement("tr");
    var tdL = document.createElement("td"); setText(tdL, label);
    var tdN = document.createElement("td"); setText(tdN, fmtNum(posts.length));
    var tdE = document.createElement("td");
    if (posts.length < 2) setText(tdE, tr("content.b2n.notEnough"));
    else setText(tdE, b2nPct1(median(posts.map(function (p) { return p._er; }))));
    row.appendChild(tdL); row.appendChild(tdN); row.appendChild(tdE);
    return row;
  }
  function renderAgeViews() {
    var body = el("b2AgeBody", rootEl); if (!body) return;
    body.innerHTML = "";
    var noInsights = !state.insightsAvailable;
    showNode(el("b2AgeEmpty", rootEl), state.posts.length === 0);
    showNode(el("b2AgeUnavailable", rootEl), state.posts.length > 0 && noInsights);
    showNode(el("b2AgeTable", rootEl), state.posts.length > 0 && !noInsights);
    if (!state.posts.length || noInsights) return;
    var buckets = [
      { label: tr("content.b2n.age0"), min: 0, max: 7 },
      { label: tr("content.b2n.age1"), min: 8, max: 30 },
      { label: tr("content.b2n.age2"), min: 31, max: 90 },
      { label: tr("content.b2n.age3"), min: 91, max: Infinity }
    ];
    buckets.forEach(function (b) {
      var ps = state.posts.filter(function (p) {
        return p._ageDays !== null && p._ageDays >= b.min && p._ageDays <= b.max &&
          p._viewsPerDay !== null;
      });
      var row = document.createElement("tr");
      var tdL = document.createElement("td"); setText(tdL, b.label);
      var tdN = document.createElement("td"); setText(tdN, fmtNum(ps.length));
      var tdV = document.createElement("td");
      if (ps.length < 2) setText(tdV, tr("content.b2n.notEnough"));
      else setText(tdV, fmtNum(Math.round(median(ps.map(function (p) { return p._viewsPerDay; })))));
      row.appendChild(tdL); row.appendChild(tdN); row.appendChild(tdV);
      body.appendChild(row);
    });
  }
  function renderStreak() {
    var cur = el("b2StreakCurrent", rootEl), lon = el("b2StreakLongest", rootEl);
    var emptyEl = el("b2StreakEmpty", rootEl);
    if (!cur) return;
    var IST_MS = 5.5 * 3600000, DAY_MS = 86400000;
    function mondayKey(ts) {
      var s = new Date(new Date(ts).getTime() + IST_MS);
      var back = (s.getUTCDay() + 6) % 7;
      return Date.UTC(s.getUTCFullYear(), s.getUTCMonth(), s.getUTCDate() - back);
    }
    var dated = state.posts.filter(function (p) {
      return p && p.timestamp && !isNaN(new Date(p.timestamp).getTime());
    });
    if (!dated.length) {
      setText(cur, "\u2014"); setText(lon, "\u2014");
      showNode(emptyEl, true);
      return;
    }
    showNode(emptyEl, false);
    var counts = {};
    var earliest = null;
    var thisMonday = mondayKey(Date.now());
    dated.forEach(function (p) {
      var k = mondayKey(p.timestamp);
      if (k > thisMonday) k = thisMonday;
      counts[k] = (counts[k] || 0) + 1;
      if (earliest === null || k < earliest) earliest = k;
    });
    var curStreak = 0;
    for (var w = thisMonday; w >= earliest; w -= 7 * DAY_MS) {
      if ((counts[w] || 0) > 0) curStreak++;
      else break;
    }
    var longest = 0, run = 0;
    for (var w2 = earliest; w2 <= thisMonday; w2 += 7 * DAY_MS) {
      if ((counts[w2] || 0) > 0) { run++; if (run > longest) longest = run; }
      else run = 0;
    }
    setText(cur, tr("content.b2n.streakWeeks", { n: curStreak }));
    setText(lon, tr("content.b2n.streakWeeks", { n: longest }));
  }
  function renderPublishMix() {
    var body = el("b2MixBody", rootEl); if (!body) return;
    body.innerHTML = "";
    var posts = state.posts;
    showNode(el("b2MixEmpty", rootEl), posts.length === 0);
    showNode(el("b2MixTable", rootEl), posts.length > 0);
    if (!posts.length) return;
    var groups = [
      { label: tr("content.filterReels"), type: "reel" },
      { label: tr("content.filterImages"), type: "image" },
      { label: tr("content.filterCarousels"), type: "carousel" }
    ];
    groups.forEach(function (g) {
      var n = posts.filter(function (p) { return p._type === g.type; }).length;
      var row = document.createElement("tr");
      var tdL = document.createElement("td"); setText(tdL, g.label);
      var tdN = document.createElement("td"); setText(tdN, fmtNum(n));
      var tdS = document.createElement("td");
      setText(tdS, (n ? (Math.round(n / posts.length * 1000) / 10).toFixed(1) : "0.0") + "%");
      row.appendChild(tdL); row.appendChild(tdN); row.appendChild(tdS);
      body.appendChild(row);
    });
  }
  function renderTagsOnOff() {
    var body = el("b2TagsBody", rootEl); if (!body) return;
    body.innerHTML = "";
    var noInsights = !state.insightsAvailable;
    showNode(el("b2TagsEmpty", rootEl), state.posts.length === 0);
    showNode(el("b2TagsUnavailable", rootEl), state.posts.length > 0 && noInsights);
    showNode(el("b2TagsTable", rootEl), state.posts.length > 0 && !noInsights);
    if (!state.posts.length || noInsights) return;
    body.appendChild(b2nErRow(tr("content.b2n.tagsWith"),
      state.posts.filter(function (p) { return b2nHasHashtag(p); })));
    body.appendChild(b2nErRow(tr("content.b2n.tagsWithout"),
      state.posts.filter(function (p) { return !b2nHasHashtag(p); })));
  }
  function renderMentions() {
    var body = el("b2MentionsBody", rootEl); if (!body) return;
    body.innerHTML = "";
    var noInsights = !state.insightsAvailable;
    showNode(el("b2MentionsEmpty", rootEl), state.posts.length === 0);
    showNode(el("b2MentionsUnavailable", rootEl), state.posts.length > 0 && noInsights);
    showNode(el("b2MentionsTable", rootEl), state.posts.length > 0 && !noInsights);
    if (!state.posts.length || noInsights) return;
    body.appendChild(b2nErRow(tr("content.b2n.mentionsWith"),
      state.posts.filter(function (p) { return b2nHasMention(p); })));
    body.appendChild(b2nErRow(tr("content.b2n.mentionsWithout"),
      state.posts.filter(function (p) { return !b2nHasMention(p); })));
  }
  function renderEmojiCap() {
    var body = el("b2EmojiBody", rootEl); if (!body) return;
    body.innerHTML = "";
    var noInsights = !state.insightsAvailable;
    showNode(el("b2EmojiEmpty", rootEl), state.posts.length === 0);
    showNode(el("b2EmojiUnavailable", rootEl), state.posts.length > 0 && noInsights);
    showNode(el("b2EmojiTable", rootEl), state.posts.length > 0 && !noInsights);
    if (!state.posts.length || noInsights) return;
    body.appendChild(b2nErRow(tr("content.b2n.emojiWith"),
      state.posts.filter(function (p) { return b2nHasEmoji(p); })));
    body.appendChild(b2nErRow(tr("content.b2n.emojiWithout"),
      state.posts.filter(function (p) { return !b2nHasEmoji(p); })));
  }
  function renderDepth() {
    var list = el("b2DepthList", rootEl); if (!list) return;
    list.innerHTML = "";
    var withLikes = state.posts.filter(function (p) {
      return typeof p.like_count === "number" && p.like_count >= 5 &&
        typeof p.comments_count === "number";
    });
    var ratios = withLikes.map(function (p) {
      return p.comments_count / p.like_count * 100;
    });
    var med = median(ratios);
    var medEl = el("b2DepthMedian", rootEl);
    if (medEl) setText(medEl, med === null ? "\u2014" : (Math.round(med * 10) / 10).toFixed(1));
    showNode(el("b2DepthEmpty", rootEl), withLikes.length < 2);
    withLikes.slice().sort(function (a, b) {
      return (b.comments_count / b.like_count) - (a.comments_count / a.like_count);
    }).slice(0, 3).forEach(function (p) {
      var li = document.createElement("li"); li.className = "b2-row";
      var main = document.createElement("div");
      var name = document.createElement("strong");
      setText(name, (p.caption || "").slice(0, 60) || p.id);
      var meta = document.createElement("p"); meta.className = "muted small";
      setText(meta, (Math.round(p.comments_count / p.like_count * 1000) / 10).toFixed(1) +
        " / 100 likes \u00b7 " + fmtNum(p.like_count) + " likes \u00b7 " +
        fmtNum(p.comments_count) + " comments");
      main.appendChild(name); main.appendChild(meta);
      li.appendChild(main);
      list.appendChild(li);
    });
  }
  function renderMomentum() {
    var body = el("b2MomentumBody", rootEl); if (!body) return;
    body.innerHTML = "";
    var noInsights = !state.insightsAvailable;
    showNode(el("b2MomentumEmpty", rootEl), state.posts.length === 0);
    showNode(el("b2MomentumUnavailable", rootEl), state.posts.length > 0 && noInsights);
    showNode(el("b2MomentumTable", rootEl), state.posts.length > 0 && !noInsights);
    var verdict = el("b2MomentumVerdict", rootEl);
    if (verdict) setText(verdict, "\u2014");
    if (!state.posts.length || noInsights) return;
    var sorted = state.posts.slice().sort(function (a, b) {
      return new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime();
    });
    if (sorted.length < 10) {
      showNode(el("b2MomentumTable", rootEl), false);
      if (verdict) setText(verdict, tr("content.b2n.notEnough"));
      return;
    }
    var groups = [
      { label: tr("content.b2n.momentumRecent"), ps: sorted.slice(0, 5) },
      { label: tr("content.b2n.momentumOlder"), ps: sorted.slice(-5) }
    ];
    var meds = [];
    groups.forEach(function (g) {
      var ps = g.ps.filter(function (p) { return p._viewsPerDay !== null; });
      var med = median(ps.map(function (p) { return p._viewsPerDay; }));
      meds.push(med);
      var row = document.createElement("tr");
      var tdL = document.createElement("td"); setText(tdL, g.label);
      var tdN = document.createElement("td"); setText(tdN, fmtNum(ps.length));
      var tdV = document.createElement("td");
      if (ps.length < 2) setText(tdV, tr("content.b2n.notEnough"));
      else setText(tdV, med === null ? "\u2014" : fmtNum(Math.round(med)));
      row.appendChild(tdL); row.appendChild(tdN); row.appendChild(tdV);
      body.appendChild(row);
    });
    if (verdict) {
      if (meds[0] === null || meds[1] === null) setText(verdict, "\u2014");
      else setText(verdict, tr("content.b2n.momentumVerdict", {
        a: fmtNum(Math.round(meds[0])), b: fmtNum(Math.round(meds[1])) }));
    }
  }

  function renderAll() {
    renderTop(); renderVirality(); renderPrePublish(); renderReelsVsPosts(); renderRatios(); renderBestTime(); renderBestTimePerFormat();
    renderAgeViews(); renderStreak(); renderPublishMix(); renderTagsOnOff(); renderMentions(); renderEmojiCap(); renderDepth(); renderMomentum();
    renderHashtags(); renderCaptionDrafts(); renderWords(); renderConsistency(); renderNiches(); renderHashtagCount(); renderStories(); renderCaptionLength();
    var upd = el("b2Updated", rootEl);
    if (upd) {
      var d = state.lastUpdated;
      setText(upd, d ? tr("content.updated", { date: d.toLocaleString() }) : "—");
    }
  }
  function setStateMsg(key) {
    var n = el("b2State", rootEl);
    if (!n) return;
    if (!key) { showNode(n, false); return; }
    setText(n, tr(key)); showNode(n, true);
  }

  /* ---------- fetch + mount ---------- */
  function refreshContent() {
    if (!rootEl) return Promise.resolve(false);
    setStateMsg("content.stateLoading");
    return apiFetch("/api/media?limit=" + MEDIA_LIMIT).then(function (r) {
      if (!r.res || !r.res.ok || !r.data || r.data.ok === false) {
        if (r.res && r.res.status === 401) { setStateMsg("content.stateNotConnected"); return false; }
        setStateMsg("content.stateLoadFailed"); return false;
      }
      var media = Array.isArray(r.data.media) ? r.data.media : [];
      state.posts = media;
      state.insights = {};
      state.insightsAvailable = false;
      return probeInsights(media).then(function (ok) {
        state.insightsAvailable = ok;
        state.posts = enrich(media, Date.now());
        state.lastUpdated = new Date();
        setStateMsg(null);
        renderAll();
        return true;
      });
    }).catch(function () { setStateMsg("content.stateLoadFailed"); return false; });
  }
  function wireControls() {
    if (wired || !rootEl) return;
    wired = true;
    var chips = rootEl.querySelectorAll("[data-b2-filter]");
    chips.forEach(function (chip) {
      chip.addEventListener("click", function () {
        state.filter = chip.getAttribute("data-b2-filter") || "all";
        chips.forEach(function (c) { c.classList.toggle("is-active", c === chip); });
        renderTop();
      });
    });
    var sort = el("b2Sort", rootEl);
    if (sort) sort.addEventListener("change", function () { state.sort = sort.value; renderTop(); });
  }
  function mountContent(root) {
    rootEl = root || el("b2Content");
    if (!rootEl) return Promise.resolve(false);
    wireControls();
    return refreshContent();
  }

  if (typeof window !== "undefined") {
    window.NextViralContent = { mountContent: mountContent, refreshContent: refreshContent };
  }
  if (typeof module !== "undefined" && module.exports) {
    module.exports = { mountContent: mountContent, refreshContent: refreshContent };
  }
})();

/* ==================================================================
   B9 integration — B2b-planner (section.js, inlined verbatim; logic unchanged)
   ================================================================== */
/* B2b — Content Calendar + Visual Grid Planner (FRAGMENT, not wired into
 * app.js yet). Separate from B2-content (content.* / mountContent) — own
 * folder, own keys (calendar.* / gridplanner.*), own mount functions.
 *
 * Data contract (A3 Worker API map — read-only, Worker untouched):
 *   GET /api/media?limit=100  -> { ok, media: [{ id, caption, media_type,
 *     media_url, thumbnail_url, permalink, timestamp, like_count,
 *     comments_count }] } — session required, 401 not_logged_in without one.
 *   No scheduled_posts / draft-store route exists in the deployed Worker
 *   (A3: 14 routes only). Drafts are therefore NOT fetched and NOT invented:
 *   the drafts area stays on its honest "Not yet available" text.
 *   Grid order is client-side preview only — no endpoint saves it, so it is
 *   never persisted and never changes Instagram.
 *
 * Shared helpers from app.js are used when present (fetchJson, fmt, t);
 * tiny local fallbacks exist only so the fragment does not crash standalone.
 * No demo/hardcoded numbers or accounts. No secrets/tokens. textContent /
 * createElement only — no innerHTML with data.
 *
 * Public API (integration calls these): mountCalendar(rootEl),
 * mountGridPlanner(rootEl), refreshPlanner().
 * Also exposed as window.NextViralPlanner = { mountCalendar,
 * mountGridPlanner, refreshPlanner }.
 */
(function () {
  "use strict";

  /* ---------- shared helpers (app.js) with local fallbacks ---------- */
  var API_BASE_FALLBACK = "https://next-viral-api.next-viral.workers.dev";
  function apiBase() {
    return (typeof API_BASE === "string" && API_BASE) || API_BASE_FALLBACK;
  }
  function apiFetch(path) {
    if (typeof fetchJson === "function") return fetchJson(path);
    var ctrl = new AbortController();
    var timer = setTimeout(function () { ctrl.abort(); }, 30000);
    return fetch(apiBase() + path, { credentials: "include", signal: ctrl.signal })
      .then(function (res) { return res.json().catch(function () { return {}; }).then(function (d) { return { res: res, data: d }; }); })
      .finally(function () { clearTimeout(timer); });
  }
  function fmtNum(n) {
    if (typeof fmt === "function") return fmt(n);
    return typeof n === "number" ? n.toLocaleString("en-US") : "—";
  }
  function tr(key, vars) {
    if (typeof t === "function") return t(key, vars);
    var s = (FALLBACK_EN[key] || key);
    if (vars) for (var k in vars) s = s.replace("{" + k + "}", String(vars[k]));
    return s;
  }
  /* Minimal EN fallback for dynamic strings only (static markup uses
     data-i18n + STRINGS after the coordinator merges i18n.json). */
  var FALLBACK_EN = {
    "calendar.stateLoading": "Loading your posts…",
    "calendar.stateNotConnected": "Connect Instagram to see your calendar and grid.",
    "calendar.stateLoadFailed": "Your posts could not be loaded right now.",
    "calendar.updated": "Last updated {date}",
    "calendar.postsCount": "{n} posts",
    "calendar.dayTitle": "Posts on {date}",
    "calendar.dayEmpty": "No posts on this day.",
    "calendar.noPostsMonth": "No posts this month.",
    "gridplanner.showingCount": "{n} posts",
    "gridplanner.typeReel": "Reel",
    "gridplanner.typeCarousel": "Album",
    "gridplanner.typeImage": "Photo",
    "gridplanner.moveEarlier": "← Earlier",
    "gridplanner.moveLater": "Later →",
    "gridplanner.orderReset": "Order reset to newest first."
  };
  function el(id, root) {
    return root ? root.querySelector("#" + id) : document.getElementById(id);
  }
  function setText(node, text) { if (node) node.textContent = text; }
  function showNode(node, show) { if (node) node.hidden = !show; }
  function lang() {
    try { return (typeof window !== "undefined" && window.localStorage.getItem("nv-lang")) || "en"; } catch (e) { return "en"; }
  }

  /* ---------- constants ---------- */
  var MEDIA_LIMIT = 100;            /* Worker max for /api/media (A2/A3) */
  var CAL_THUMBS = 3;               /* thumbnails shown per calendar day cell */

  /* ---------- IST date helpers (calendar dates are IST, like B2 §2.4) ---------- */
  var istDateFmt = null, istMonthFmt = null;
  try {
    istDateFmt = new Intl.DateTimeFormat("en-GB", { timeZone: "Asia/Kolkata", year: "numeric", month: "2-digit", day: "2-digit", weekday: "short" });
    istMonthFmt = new Intl.DateTimeFormat("en-GB", { timeZone: "Asia/Kolkata", month: "long", year: "numeric" });
  } catch (e) { istDateFmt = null; istMonthFmt = null; }
  /* IST calendar parts for a timestamp: { y, m (1-12), d, wd (0=Sun), key "YYYY-MM-DD" }. */
  function istParts(ts) {
    var d = new Date(ts);
    if (istDateFmt) {
      var parts = {};
      istDateFmt.formatToParts(d).forEach(function (p) { parts[p.type] = p.value; });
      var wd = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].indexOf(parts.weekday);
      return {
        y: parseInt(parts.year, 10), m: parseInt(parts.month, 10),
        d: parseInt(parts.day, 10), wd: wd < 0 ? 0 : wd,
        key: parts.year + "-" + parts.month + "-" + parts.day
      };
    }
    var s = new Date(d.getTime() + 5.5 * 3600000); /* fallback: UTC+5:30 */
    var mm = String(s.getUTCMonth() + 1).padStart(2, "0");
    var dd = String(s.getUTCDate()).padStart(2, "0");
    return { y: s.getUTCFullYear(), m: s.getUTCMonth() + 1, d: s.getUTCDate(), wd: s.getUTCDay(), key: s.getUTCFullYear() + "-" + mm + "-" + dd };
  }
  function todayKey() { return istParts(Date.now()).key; }
  function monthLabel(y, m) {
    /* First day of the IST month, formatted in the current UI language. */
    var loc = lang() === "bn" ? "bn" : "en";
    try {
      return new Intl.DateTimeFormat(loc, { timeZone: "Asia/Kolkata", month: "long", year: "numeric" })
        .format(new Date(Date.UTC(y, m - 1, 1, 0, 0, 0) - 5.5 * 3600000));
    } catch (e) {
      return istMonthFmt ? istMonthFmt.format(new Date(Date.UTC(y, m - 1, 1))) : (y + "-" + m);
    }
  }
  function dayLabel(key) {
    var p = key.split("-").map(function (x) { return parseInt(x, 10); });
    var loc = lang() === "bn" ? "bn" : "en";
    try {
      return new Intl.DateTimeFormat(loc, { timeZone: "Asia/Kolkata", weekday: "long", day: "numeric", month: "long", year: "numeric" })
        .format(new Date(Date.UTC(p[0], p[1] - 1, p[2], 0, 0, 0) - 5.5 * 3600000));
    } catch (e) { return key; }
  }
  function normType(mt) {
    var s = String(mt || "").toLowerCase();
    if (s.indexOf("reel") !== -1 || s === "video") return "reel";
    if (s.indexOf("carousel") !== -1 || s.indexOf("album") !== -1) return "carousel";
    return "image";
  }
  function typeLabel(mt) {
    var n = normType(mt);
    return n === "reel" ? tr("gridplanner.typeReel")
      : n === "carousel" ? tr("gridplanner.typeCarousel") : tr("gridplanner.typeImage");
  }

  /* ---------- state ---------- */
  var rootEl = null, wired = false;
  var state = {
    posts: [],            /* synced media, newest first as returned by /api/media */
    byDay: {},            /* "YYYY-MM-DD" (IST) -> [posts] */
    gridOrder: [],        /* post ids in current preview order */
    lastUpdated: null,
    viewYear: null, viewMonth: null,   /* calendar month being shown (IST) */
    selectedKey: null
  };

  /* ---------- shared post row (same shape as B2 postLine) ---------- */
  function postLine(p) {
    var li = document.createElement("li");
    li.className = "b2b-post";
    var a = document.createElement("a");
    a.className = "b2b-post-link";
    a.href = p.permalink || "#";
    a.target = "_blank"; a.rel = "noopener";
    var thumb = (p.r2_thumbnail_url || p.thumbnail_url || p.media_url) || "";
    if (thumb) {
      var img = document.createElement("img");
      img.className = "b2b-thumb"; img.src = thumb; img.loading = "lazy";
      img.alt = (p.caption || "").slice(0, 120);
      /* H-count: one retry, then hide the broken image (row keeps caption
         + counts; no white hole). Same rule as the main grid. */
      img.addEventListener("error", function onB2bThumbError() {
        if (!img.dataset.nvRetried) { img.dataset.nvRetried = "1"; img.src = thumb; }
        else { img.removeEventListener("error", onB2bThumbError); img.style.display = "none"; }
      });
      a.appendChild(img);
    }
    var body = document.createElement("div"); body.className = "b2b-post-body";
    var cap = document.createElement("p"); cap.className = "b2b-post-cap";
    setText(cap, (p.caption || "").trim() || "—");
    var meta = document.createElement("p"); meta.className = "b2b-post-meta muted small";
    var bits = [typeLabel(p.media_type)];
    if (p.timestamp) bits.push(new Date(p.timestamp).toLocaleString());
    bits.push("♥ " + fmtNum(p.like_count) + "  💬 " + fmtNum(p.comments_count));
    setText(meta, bits.join(" · "));
    body.appendChild(cap); body.appendChild(meta);
    a.appendChild(body);
    li.appendChild(a);
    return li;
  }

  /* ---------- (1) Content Calendar ---------- */
  function renderCalendar() {
    var body = el("b2bCalBody", rootEl); if (!body) return;
    var now = istParts(Date.now());
    if (state.viewYear === null) { state.viewYear = now.y; state.viewMonth = now.m; }
    if (!state.selectedKey) state.selectedKey = todayKey();
    setText(el("b2bCalMonthLabel", rootEl), monthLabel(state.viewYear, state.viewMonth));
    /* Month summary: posts in this month + busiest day (most posts; ties -> earliest). */
    var monthPosts = state.posts.filter(function (p) { return p._ist && p._ist.y === state.viewYear && p._ist.m === state.viewMonth; });
    setText(el("b2bCalMonthCount", rootEl), monthPosts.length ? tr("calendar.postsCount", { n: fmtNum(monthPosts.length) }) : "—");
    setText(el("b2bCalTotal", rootEl), state.posts.length ? fmtNum(state.posts.length) : "—");
    var counts = {};
    monthPosts.forEach(function (p) { counts[p._ist.key] = (counts[p._ist.key] || 0) + 1; });
    var bestKey = null, bestN = 0;
    Object.keys(counts).sort().forEach(function (k) { if (counts[k] > bestN) { bestN = counts[k]; bestKey = k; } });
    setText(el("b2bCalBusiest", rootEl), bestKey ? dayLabel(bestKey) + " (" + fmtNum(bestN) + ")" : "—");
    /* Grid: first weekday of the month (IST) + days in month. */
    var firstWd = istParts(Date.UTC(state.viewYear, state.viewMonth - 1, 1) - 5.5 * 3600000).wd;
    var daysInMonth = new Date(Date.UTC(state.viewYear, state.viewMonth, 0)).getUTCDate();
    body.innerHTML = "";
    var day = 1;
    for (var week = 0; week < 6 && day <= daysInMonth; week++) {
      var row = document.createElement("tr");
      for (var wd = 0; wd < 7; wd++) {
        var td = document.createElement("td");
        if ((week === 0 && wd < firstWd) || day > daysInMonth) {
          td.className = "is-empty";
          row.appendChild(td);
          continue;
        }
        var key = state.viewYear + "-" + String(state.viewMonth).padStart(2, "0") + "-" + String(day).padStart(2, "0");
        var posts = state.byDay[key] || [];
        var num = document.createElement("span"); num.className = "b2b-cal-daynum";
        setText(num, String(day));
        td.appendChild(num);
        if (key === todayKey()) td.classList.add("is-today");
        if (key === state.selectedKey) td.classList.add("is-selected");
        if (posts.length) {
          var thumbs = document.createElement("div"); thumbs.className = "b2b-cal-thumbs";
          posts.slice(0, CAL_THUMBS).forEach(function (p) {
            var src = p.r2_thumbnail_url || p.thumbnail_url || p.media_url;
            if (!src) return;
            var im = document.createElement("img");
            im.src = src; im.loading = "lazy"; im.alt = "";
            /* H-count: one retry, then hide the broken calendar thumb. */
            im.addEventListener("error", function onB2bCalThumbError() {
              if (!im.dataset.nvRetried) { im.dataset.nvRetried = "1"; im.src = src; }
              else { im.removeEventListener("error", onB2bCalThumbError); im.style.display = "none"; }
            });
            thumbs.appendChild(im);
          });
          td.appendChild(thumbs);
          if (posts.length > CAL_THUMBS) {
            var more = document.createElement("span"); more.className = "b2b-cal-more";
            setText(more, "+" + (posts.length - CAL_THUMBS));
            td.appendChild(more);
          }
        }
        (function (k) {
          td.addEventListener("click", function () { state.selectedKey = k; renderCalendar(); renderDay(); });
        })(key);
        row.appendChild(td);
        day++;
      }
      body.appendChild(row);
    }
  }
  function renderDay() {
    var title = el("b2bDayTitle", rootEl);
    var list = el("b2bDayList", rootEl); if (!list) return;
    list.innerHTML = "";
    var posts = state.selectedKey ? (state.byDay[state.selectedKey] || []) : [];
    setText(title, state.selectedKey ? tr("calendar.dayTitle", { date: dayLabel(state.selectedKey) }) : "—");
    posts.slice().sort(function (a, b) { return new Date(b.timestamp) - new Date(a.timestamp); })
      .forEach(function (p) { list.appendChild(postLine(p)); });
    showNode(el("b2bDayEmpty", rootEl), posts.length === 0);
  }

  /* ---------- (2) Visual Grid Planner ---------- */
  function orderedPosts() {
    var map = {};
    state.posts.forEach(function (p) { map[p.id] = p; });
    return state.gridOrder.map(function (id) { return map[id]; }).filter(Boolean);
  }
  function moveTile(id, dir) {
    var i = state.gridOrder.indexOf(id);
    var j = i + dir;
    if (i < 0 || j < 0 || j >= state.gridOrder.length) return;
    state.gridOrder.splice(i, 1);
    state.gridOrder.splice(j, 0, id);
    renderGrid();
  }
  function renderGrid() {
    var grid = el("b2bGrid", rootEl); if (!grid) return;
    grid.innerHTML = "";
    var posts = orderedPosts();
    setText(el("b2bGridCount", rootEl), posts.length ? tr("gridplanner.showingCount", { n: fmtNum(posts.length) }) : "—");
    showNode(el("b2bGridEmpty", rootEl), posts.length === 0);
    posts.forEach(function (p) {
      var tile = document.createElement("div");
      tile.className = "b2b-tile";
      tile.draggable = true;
      tile.dataset.postId = p.id;
      var src = p.r2_thumbnail_url || p.thumbnail_url || p.media_url;
      if (src) {
        var img = document.createElement("img");
        img.src = src; img.loading = "lazy";
        img.alt = (p.caption || "").slice(0, 120);
        /* H-count: one retry, then hide the broken tile image (tile keeps
           its themed background + type badge; no white hole). */
        img.addEventListener("error", function onB2bTileThumbError() {
          if (!img.dataset.nvRetried) { img.dataset.nvRetried = "1"; img.src = src; }
          else { img.removeEventListener("error", onB2bTileThumbError); img.style.display = "none"; }
        });
        tile.appendChild(img);
      }
      var badge = document.createElement("span"); badge.className = "b2b-tile-type";
      setText(badge, typeLabel(p.media_type));
      tile.appendChild(badge);
      /* Touch-friendly reorder: move earlier/later buttons (drag is
         unreliable on touch, so buttons are the real control on mobile). */
      var mv = document.createElement("span"); mv.className = "b2b-tile-move";
      var prev = document.createElement("button"); prev.type = "button";
      setText(prev, "←"); prev.setAttribute("aria-label", tr("gridplanner.moveEarlier"));
      prev.addEventListener("click", function (e) { e.stopPropagation(); moveTile(p.id, -1); });
      var next = document.createElement("button"); next.type = "button";
      setText(next, "→"); next.setAttribute("aria-label", tr("gridplanner.moveLater"));
      next.addEventListener("click", function (e) { e.stopPropagation(); moveTile(p.id, 1); });
      mv.appendChild(prev); mv.appendChild(next);
      tile.appendChild(mv);
      tile.addEventListener("dragstart", function (e) {
        tile.classList.add("dragging");
        try { e.dataTransfer.setData("text/plain", p.id); e.dataTransfer.effectAllowed = "move"; } catch (err) {}
      });
      tile.addEventListener("dragend", function () { tile.classList.remove("dragging"); });
      tile.addEventListener("dragover", function (e) { e.preventDefault(); tile.classList.add("drag-over"); });
      tile.addEventListener("dragleave", function () { tile.classList.remove("drag-over"); });
      tile.addEventListener("drop", function (e) {
        e.preventDefault(); tile.classList.remove("drag-over");
        var dragged = "";
        try { dragged = e.dataTransfer.getData("text/plain"); } catch (err) {}
        if (!dragged || dragged === p.id) return;
        var from = state.gridOrder.indexOf(dragged);
        var to = state.gridOrder.indexOf(p.id);
        if (from < 0 || to < 0) return;
        state.gridOrder.splice(from, 1);
        state.gridOrder.splice(to, 0, dragged);
        renderGrid();
      });
      grid.appendChild(tile);
    });
  }
  function renderAll() {
    renderCalendar(); renderDay(); renderGrid();
    var upd = el("b2bUpdated", rootEl);
    if (upd) setText(upd, state.lastUpdated ? tr("calendar.updated", { date: state.lastUpdated.toLocaleString() }) : "—");
  }
  function setStateMsg(key) {
    var n = el("b2bState", rootEl);
    if (!n) return;
    if (!key) { showNode(n, false); return; }
    setText(n, tr(key)); showNode(n, true);
  }

  /* ---------- fetch + mount ---------- */
  function refreshPlanner() {
    if (!rootEl) return Promise.resolve(false);
    setStateMsg("calendar.stateLoading");
    return apiFetch("/api/media?limit=" + MEDIA_LIMIT).then(function (r) {
      if (!r.res || !r.res.ok || !r.data || r.data.ok === false) {
        if (r.res && r.res.status === 401) { setStateMsg("calendar.stateNotConnected"); return false; }
        setStateMsg("calendar.stateLoadFailed"); return false;
      }
      var media = Array.isArray(r.data.media) ? r.data.media : [];
      state.posts = media.map(function (p) { p._ist = p.timestamp ? istParts(p.timestamp) : null; return p; });
      state.byDay = {};
      state.posts.forEach(function (p) {
        if (!p._ist) return;
        if (!state.byDay[p._ist.key]) state.byDay[p._ist.key] = [];
        state.byDay[p._ist.key].push(p);
      });
      /* Grid starts in Instagram order: newest first, as /api/media returns. */
      state.gridOrder = state.posts.map(function (p) { return p.id; });
      state.lastUpdated = new Date();
      setStateMsg(null);
      renderAll();
      return true;
    }).catch(function () { setStateMsg("calendar.stateLoadFailed"); return false; });
  }
  function shiftMonth(delta) {
    if (state.viewYear === null) { var n = istParts(Date.now()); state.viewYear = n.y; state.viewMonth = n.m; }
    var m = state.viewMonth + delta;
    var y = state.viewYear;
    while (m < 1) { m += 12; y--; }
    while (m > 12) { m -= 12; y++; }
    state.viewYear = y; state.viewMonth = m;
    renderCalendar();
  }
  function wireControls() {
    if (wired || !rootEl) return;
    wired = true;
    var prev = el("b2bCalPrev", rootEl);
    if (prev) prev.addEventListener("click", function () { shiftMonth(-1); });
    var next = el("b2bCalNext", rootEl);
    if (next) next.addEventListener("click", function () { shiftMonth(1); });
    var today = el("b2bCalToday", rootEl);
    if (today) today.addEventListener("click", function () {
      var n = istParts(Date.now());
      state.viewYear = n.y; state.viewMonth = n.m; state.selectedKey = todayKey();
      renderCalendar(); renderDay();
    });
    var reset = el("b2bGridReset", rootEl);
    if (reset) reset.addEventListener("click", function () {
      state.gridOrder = state.posts.map(function (p) { return p.id; });
      renderGrid();
    });
  }
  function mountCalendar(root) {
    rootEl = root || el("b2bPlanner");
    if (!rootEl) return Promise.resolve(false);
    wireControls();
    return refreshPlanner();
  }
  function mountGridPlanner(root) {
    rootEl = root || el("b2bPlanner");
    if (!rootEl) return Promise.resolve(false);
    wireControls();
    /* Reuse the already-fetched posts when present; fetch only if empty. */
    if (state.posts.length || state.lastUpdated) { renderGrid(); return Promise.resolve(true); }
    return refreshPlanner();
  }

  if (typeof window !== "undefined") {
    window.NextViralPlanner = { mountCalendar: mountCalendar, mountGridPlanner: mountGridPlanner, refreshPlanner: refreshPlanner };
  }
  if (typeof module !== "undefined" && module.exports) {
    module.exports = { mountCalendar: mountCalendar, mountGridPlanner: mountGridPlanner, refreshPlanner: refreshPlanner };
  }
})();

/* ==================================================================
   B9 integration — B3-comments (section.js, inlined verbatim; logic unchanged)
   ================================================================== */
/* B3 — Comments (feature-parity fragment).
   Mount: mountComments(rootEl, helpers?) — rootEl is #commentsSection.
   Refresh: refreshComments() — reloads the per-video list (GET /api/media)
   and re-renders dynamic strings. Call renderComments() again from
   applyLang() so dynamic text follows the language switch.
   Uses the SHARED helpers from app.js when present (window.fetchJson,
   window.t, window.fmt); falls back to small local equivalents so the
   fragment also works standalone. Never touches Worker/D1/Meta.
   Rules enforced here (A4 §3.3, A1 §3 (3), A3 §3.10):
     - reply 1–500 chars (emoji_only: empty text allowed); no URL;
       no asking for a follow/like (EN + BN patterns);
     - emoji: at most 3 per reply, always the first 3 picked;
     - draft -> approval -> post; POST /api/comments/reply is sent ONLY
       with approved:true, and only for a comment chosen from the queue.
       The queue endpoint (GET /api/comments, P-A1-02) is live in the
       Worker, so a comment can be chosen from the queue; the Post
       button enables once one is chosen (the table is empty until the
       comment sync runs — then the queue says "Not yet synced");
     - moderation is hide/unhide only — no delete action exists here;
     - Auto DM: no UI at all. Auto reply: OFF by default, per-video
       scope only, cap per minute + gap between actions.
   No demo/fake comments, numbers or accounts. No secrets/tokens.
   User-authored templates + settings live in localStorage only
   (nv-comments-templates, nv-comments-settings, nv-comments-recent-emojis). */

(function () {
  "use strict";

  var API_BASE = "https://next-viral-api.next-viral.workers.dev";
  var LS_TEMPLATES = "nv-comments-templates";
  var LS_SETTINGS = "nv-comments-settings";
  var LS_RECENT_EMOJIS = "nv-comments-recent-emojis";

  var MAX_LEN = 500;
  var MAX_EMOJIS = 3;
  var RECENT_MAX = 8;
  var CAP_MIN = 1, CAP_MAX = 8, CAP_DEFAULT = 2;
  var GAP_MIN = 10, GAP_MAX = 120, GAP_DEFAULT = 20;

  /* Fixed emoji sets (A4 §3.3: deterministic, first 3 — never random). */
  var EMOJI_SETS = [
    { id: "warm", emojis: ["❤️", "🙏", "😊"] },
    { id: "love", emojis: ["😍", "❤️", "🔥"] },
    { id: "cheer", emojis: ["👏", "🎉", "😊"] },
    { id: "thanks", emojis: ["🙏", "❤️", "😊"] }
  ];
  var EMOJI_PICKER = [];
  EMOJI_SETS.forEach(function (s) {
    s.emojis.forEach(function (e) { if (EMOJI_PICKER.indexOf(e) === -1) EMOJI_PICKER.push(e); });
  });

  /* Asking for a follow/like — EN + BN patterns (A4 §3.3). */
  var FOLLOW_PATTERNS = [
    /follow\s+(me|us|back|please|this|my|our)/i,
    /please\s+follow/i,
    /like\s+(this|my|our|the)\b/i,
    /follow\s+কর/i, /ফলো\s*কর/i,
    /লাইক\s*(দ|কর)/i, /সাবস্ক্রাইব/i
  ];
  var URL_PATTERN = /https?:\/\/|www\./i;

  /* Minimal EN fallback for dynamic strings (used only if app.js t() is absent). */
  var EN_FALLBACK = {
    "comments.statusOff": "Auto reply is off",
    "comments.statusOn": "Auto reply is on — only on the videos you choose",
    "comments.templateCount": "{n} templates",
    "comments.scopeChosen": "{n} videos chosen",
    "comments.scopeEmpty": "No videos found. Connect Instagram and publish a post first.",
    "comments.scopeLoading": "Loading your videos…",
    "comments.scopeNotConnected": "Connect Instagram to choose videos.",
    "comments.emojiPicked": "Picked: {n} of 3",
    "comments.emojiNone": "—",
    "comments.draftCharCount": "{n} / 500",
    "comments.draftValid": "Draft looks fine.",
    "comments.draftErrorEmpty": "Reply text is empty.",
    "comments.draftErrorFollow": "Asking for a follow or like is not allowed in a reply.",
    "comments.draftErrorNoEmoji": "This mode needs at least one emoji.",
    "comments.draftErrorTooLong": "Reply must be 500 characters or fewer.",
    "comments.draftErrorUrl": "Links are not allowed in a reply.",
    "comments.draftFailed": "Reply could not be posted — try again.",
    "comments.draftSent": "Reply posted.",
    "comments.draftNeedsApproval": "Tick approval before posting.",
    "comments.draftNeedsComment": "Choose a comment from the queue first.",
    "comments.needLogin": "Connect Instagram first — replies need a live session.",
    "comments.rateLimited": "Safety limit reached — wait before the next reply.",
    "comments.lastUpdated": "Last updated: {date}",
    "comments.queueCount": "{n} unanswered comments",
    "comments.queueEmpty": "Not yet synced — no comments have been synced yet. The queue appears here once the comment sync has run.",
    "comments.queueHide": "Hide",
    "comments.queueHideFailed": "Could not hide the comment — try again.",
    "comments.queueHidden": "Comment hidden.",
    "comments.queueNotAvailable": "Not yet available — the comment list could not be read.",
    "comments.queueReply": "Reply",
    "comments.replyRate": "Reply rate: {pct}% ({a} of {t} answered)",
    "comments.replyRateEmpty": "Reply rate needs at least one synced comment.",
    "comments.topEngagersEmpty": "Not enough comments yet to rank engagers.",
    "comments.topEngagersTitle": "Top engagers"
  };

  var root = null;
  var helpers = {};
  var wired = false;

  /* Selected comment from the queue — null until the user picks one.
     The queue loads from GET /api/comments (live); while the comment
     sync has not run it is empty and this stays null. */
  var selectedComment = null; /* { comment_id, username, text, media_id } | null */
  var pickedEmojis = [];
  var videoItems = []; /* GET /api/media items, for per-video scope */
  var sentAt = []; /* timestamps (ms) of successful replies, for cap/gap */
  var lastRefreshAt = null;


  /* B1-NYA queue state: GET /api/comments is LIVE in the Worker
     (P-A1-02). `queue` is the unanswered queue (#46); `queueAll`
     (status=all) feeds top engagers (#20) + reply rate (#41). */
  var queue = { status: "loading", rows: [] };
  var queueAll = { status: "loading", rows: [] };
  var QUEUE_ENDPOINT = "/api/comments";
  var QUEUE_HIDE_ENDPOINT = "/api/comments/hide";

  /* ---------------- shared helpers (app.js first, local fallback) ---------------- */
  function t(key, vars) {
    var s;
    if (helpers.t) s = helpers.t(key, vars);
    else if (typeof window !== "undefined" && typeof window.t === "function") s = window.t(key, vars);
    else {
      s = EN_FALLBACK[key] || key;
      if (vars) Object.keys(vars).forEach(function (k) { s = s.replace("{" + k + "}", String(vars[k])); });
    }
    return s;
  }
  function fetchJson(path, opts) {
    if (helpers.fetchJson) return helpers.fetchJson(path, opts);
    if (typeof window !== "undefined" && typeof window.fetchJson === "function") return window.fetchJson(path, opts);
    var ctrl = new AbortController();
    var timer = setTimeout(function () { ctrl.abort(); }, 30000);
    return fetch(API_BASE + path, Object.assign({ credentials: "include", signal: ctrl.signal }, opts || {}))
      .then(function (res) { return res.json().catch(function () { return {}; }).then(function (data) { return { res: res, data: data }; }); })
      .finally(function () { clearTimeout(timer); });
  }
  function fmt(n) {
    if (helpers.fmt) return helpers.fmt(n);
    if (typeof window !== "undefined" && typeof window.fmt === "function") return window.fmt(n);
    return typeof n === "number" ? n.toLocaleString("en-US") : "—";
  }
  function $(id) { return root ? root.querySelector("#" + id) : document.getElementById(id); }
  function setText(el, text) { if (el) el.textContent = text; }
  function readLS(key, fallback) {
    try { var v = window.localStorage.getItem(key); return v ? JSON.parse(v) : fallback; }
    catch (e) { return fallback; }
  }
  function writeLS(key, value) {
    try { window.localStorage.setItem(key, JSON.stringify(value)); } catch (e) { /* ignore */ }
  }

  /* ---------------- state: settings + templates (user-authored only) ---------------- */
  var settings = Object.assign(
    { enabled: false, mode: "text_only", scope: "per-video", capPerMinute: CAP_DEFAULT, gapSeconds: GAP_DEFAULT, selectedMediaIds: [] },
    readLS(LS_SETTINGS, {})
  );
  var templates = readLS(LS_TEMPLATES, []); /* [] by default — no seeded/demo templates */
  var recentEmojis = readLS(LS_RECENT_EMOJIS, []);

  function saveSettings() { writeLS(LS_SETTINGS, settings); }
  function saveTemplates() { writeLS(LS_TEMPLATES, templates); }

  /* ---------------- validation (A4 §3.3) ---------------- */
  function isSingleEmoji(s) {
    if (!s) return false;
    var stripped = s.replace(/[\uFE0F\u200D]/g, "");
    var cps = Array.from(stripped);
    if (cps.length < 1 || cps.length > 4) return false;
    try {
      var re = /\p{Extended_Pictographic}/u;
      return cps.every(function (c) { return re.test(c); });
    } catch (e) {
      return cps.every(function (c) { return c.codePointAt(0) > 0x2000; });
    }
  }
  function validateReply(text, mode, emojis) {
    var clean = (text || "").trim();
    if (URL_PATTERN.test(clean)) return { ok: false, errorKey: "comments.draftErrorUrl" };
    if (FOLLOW_PATTERNS.some(function (re) { return re.test(clean); })) return { ok: false, errorKey: "comments.draftErrorFollow" };
    if (clean.length > MAX_LEN) return { ok: false, errorKey: "comments.draftErrorTooLong" };
    if (mode === "emoji_only") {
      if (!emojis || emojis.length === 0) return { ok: false, errorKey: "comments.draftErrorNoEmoji" };
      if (!emojis.every(isSingleEmoji)) return { ok: false, errorKey: "comments.draftErrorNoEmoji" };
      return { ok: true, message: "" };
    }
    if (clean.length < 1) return { ok: false, errorKey: "comments.draftErrorEmpty" };
    if (mode === "text_emoji" && (!emojis || emojis.length === 0)) return { ok: false, errorKey: "comments.draftErrorNoEmoji" };
    return { ok: true, message: "" };
  }
  function clampCap(v, min, max, def) {
    var n = parseInt(v, 10);
    if (isNaN(n)) return def;
    return Math.min(max, Math.max(min, n));
  }

  /* ---------------- template matching (A4 §3.1): exact -> contains -> fallback ---------------- */
  function norm(s) { return (s || "").trim().toLowerCase(); }
  function byPriority(a, b) { return (a.priority - b.priority) || (a.id < b.id ? -1 : a.id > b.id ? 1 : 0); }
  function matchTemplate(commentText, list) {
    var text = norm(commentText);
    var enabled = (list || []).filter(function (tpl) { return tpl.enabled !== false; });
    var exact = enabled.filter(function (tpl) { return tpl.match_type === "exact" && norm(tpl.keyword) !== "" && norm(tpl.keyword) === text; }).sort(byPriority);
    if (exact.length) return exact[0];
    var contains = enabled.filter(function (tpl) { return tpl.match_type === "contains" && norm(tpl.keyword) !== "" && text.indexOf(norm(tpl.keyword)) !== -1; }).sort(byPriority);
    if (contains.length) return contains[0];
    var fallback = enabled.filter(function (tpl) { return tpl.fallback; }).sort(byPriority);
    return fallback.length ? fallback[0] : null;
  }
  function applyPlaceholders(text, ctx) {
    var out = text || "";
    out = out.split("{name}").join(ctx.username ? "@" + ctx.username : "");
    out = out.split("{post}").join(ctx.caption ? ctx.caption.slice(0, 60) : "");
    return out;
  }
  function resolveEmojis(template) {
    /* Order (A4 §3.3): inline list -> linked set -> first keyword-matching set. First 3 only. */
    var list = [];
    if (template && Array.isArray(template.emojis) && template.emojis.length) list = template.emojis;
    else if (template && template.emoji_set) {
      var set = EMOJI_SETS.filter(function (s) { return s.id === template.emoji_set; })[0];
      if (set) list = set.emojis;
    }
    return list.filter(isSingleEmoji).slice(0, MAX_EMOJIS);
  }
  function composeReply(comment, list) {
    var tpl = matchTemplate(comment.text, list);
    if (!tpl) return null;
    var text = applyPlaceholders(tpl.reply || "", { username: comment.username, caption: comment.caption || "" });
    var emojis = resolveEmojis(tpl);
    var mode = tpl.reply_mode || settings.mode || "text_only";
    if (mode === "emoji_only") text = "";
    else if (mode === "text_emoji") text = (text ? text + " " : "") + emojis.join("");
    return { templateId: tpl.id, text: text, emojis: emojis, mode: mode };
  }

  /* ---------------- safety: cap per minute + gap (client-side guard) ---------------- */
  function canSendNow() {
    var now = Date.now();
    sentAt = sentAt.filter(function (ts) { return now - ts < 60000; });
    if (sentAt.length >= settings.capPerMinute) return false;
    if (sentAt.length && now - sentAt[sentAt.length - 1] < settings.gapSeconds * 1000) return false;
    return true;
  }

  /* ---------------- the one real write: POST /api/comments/reply ---------------- */
  function postReply(commentId, message) {
    /* Approval gate: never post without approved:true (A3 §3.10). */
    if (!selectedComment || selectedComment.comment_id !== commentId) {
      return Promise.resolve({ ok: false, errorKey: "comments.draftNeedsComment" });
    }
    if (!settings.enabled) return Promise.resolve({ ok: false, errorKey: "comments.statusOff" });
    if (!canSendNow()) return Promise.resolve({ ok: false, errorKey: "comments.rateLimited" });
    var v = validateReply(message, settings.mode, pickedEmojis);
    if (!v.ok) return Promise.resolve({ ok: false, errorKey: v.errorKey });
    return fetchJson("/api/comments/reply", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ comment_id: commentId, message: message, approved: true })
    }).then(function (r) {
      if (r.res && r.res.ok && r.data && r.data.ok) {
        sentAt.push(Date.now());
        pickedEmojis.forEach(function (e) {
          recentEmojis = [e].concat(recentEmojis.filter(function (x) { return x !== e; })).slice(0, RECENT_MAX);
        });
        writeLS(LS_RECENT_EMOJIS, recentEmojis);
        return { ok: true };
      }
      if (r.res && r.res.status === 401) return { ok: false, errorKey: "comments.needLogin" };
      return { ok: false, errorKey: "comments.draftFailed" };
    }).catch(function () { return { ok: false, errorKey: "comments.draftFailed" }; });
  }

  /* ---------------- render ---------------- */
  function renderStatus() {
    setText($("commentsStatus"), t(settings.enabled ? "comments.statusOn" : "comments.statusOff"));
    var toggle = $("commentsAutoToggle");
    if (toggle) toggle.checked = settings.enabled;
  }
  function renderTemplates() {
    var list = $("commentsTemplateList");
    if (!list) return;
    list.innerHTML = "";
    setText($("commentsTemplateCount"), t("comments.templateCount", { n: templates.length }));
    var empty = $("commentsTemplatesEmpty");
    if (empty) empty.hidden = templates.length > 0;
    templates.forEach(function (tpl) {
      var li = document.createElement("li");
      li.className = "comments-template-row";
      var kw = document.createElement("strong");
      kw.textContent = tpl.keyword || "—";
      var meta = document.createElement("span");
      meta.className = "muted small";
      meta.textContent = " · " + (tpl.match_type === "exact" ? t("comments.templateMatchExact") : t("comments.templateMatchContains")) +
        (tpl.fallback ? " · fallback" : "") + (tpl.enabled === false ? " · off" : "");
      var reply = document.createElement("p");
      reply.className = "muted small";
      reply.textContent = tpl.reply || "—";
      var rm = document.createElement("button");
      rm.type = "button";
      rm.className = "btn btn-text";
      rm.textContent = t("comments.templateRemove");
      rm.setAttribute("data-template-id", tpl.id);
      rm.addEventListener("click", function () {
        templates = templates.filter(function (x) { return x.id !== tpl.id; });
        saveTemplates();
        renderTemplates();
      });
      li.appendChild(kw); li.appendChild(meta); li.appendChild(reply); li.appendChild(rm);
      list.appendChild(li);
    });
  }
  function renderEmojiPicker() {
    var picker = $("commentsEmojiPicker");
    if (!picker) return;
    picker.innerHTML = "";
    EMOJI_PICKER.forEach(function (e) {
      var b = document.createElement("button");
      b.type = "button";
      b.className = "comments-emoji-btn" + (pickedEmojis.indexOf(e) !== -1 ? " is-picked" : "");
      b.textContent = e;
      b.setAttribute("aria-pressed", pickedEmojis.indexOf(e) !== -1 ? "true" : "false");
      b.addEventListener("click", function () {
        if (pickedEmojis.indexOf(e) !== -1) pickedEmojis = pickedEmojis.filter(function (x) { return x !== e; });
        else if (pickedEmojis.length < MAX_EMOJIS) pickedEmojis.push(e);
        /* First 3 picked are kept, in pick order — never shuffled. */
        renderEmojiPicker();
        renderDraft();
      });
      picker.appendChild(b);
    });
    setText($("commentsEmojiPicked"), t("comments.emojiPicked", { n: pickedEmojis.length }));
    setText($("commentsEmojiRecent"), recentEmojis.length ? recentEmojis.join(" ") : t("comments.emojiNone"));
  }
  function renderVideos() {
    var list = $("commentsVideoList");
    var state = $("commentsVideoState");
    if (!list) return;
    list.innerHTML = "";
    if (!videoItems.length) {
      if (state) setText(state, lastRefreshAt ? t("comments.scopeEmpty") : t("comments.scopeLoading"));
      setText($("commentsScopeChosen"), t("comments.scopeChosen", { n: 0 }));
      return;
    }
    if (state) setText(state, "");
    videoItems.forEach(function (m) {
      var li = document.createElement("li");
      var label = document.createElement("label");
      label.className = "comments-check";
      var cb = document.createElement("input");
      cb.type = "checkbox";
      cb.checked = settings.selectedMediaIds.indexOf(m.id) !== -1;
      cb.disabled = settings.scope !== "per-video";
      cb.addEventListener("change", function () {
        if (cb.checked) settings.selectedMediaIds.push(m.id);
        else settings.selectedMediaIds = settings.selectedMediaIds.filter(function (x) { return x !== m.id; });
        saveSettings();
        /* W2 bridge (B3 -> B6): keep Automation's "Chosen videos" in sync
           with the videos picked here. Guarded — no-op if B6 is not loaded. */
        if (window.AutomationSafety && typeof window.AutomationSafety.setSelectedVideos === "function") window.AutomationSafety.setSelectedVideos(settings.selectedMediaIds);
        renderVideos();
      });
      var span = document.createElement("span");
      span.textContent = (m.caption ? m.caption.slice(0, 60) : m.id) + " · " + fmt(m.like_count) + " likes · " + fmt(m.comments_count) + " comments";
      label.appendChild(cb); label.appendChild(span);
      li.appendChild(label);
      list.appendChild(li);
    });
    setText($("commentsScopeChosen"), t("comments.scopeChosen", { n: settings.selectedMediaIds.length }));
  }
  function renderDraft() {
    var ta = $("commentsDraftText");
    if (!ta) return;
    var text = ta.value || "";
    var mode = settings.mode;
    var emojis = pickedEmojis.slice(0, MAX_EMOJIS);
    var preview = mode === "emoji_only" ? emojis.join("") : (text ? text : "") + (mode === "text_emoji" && emojis.length ? " " + emojis.join("") : "");
    setText($("commentsCharCount"), t("comments.draftCharCount", { n: text.length }));
    var v = validateReply(text, mode, emojis);
    setText($("commentsDraftValid"), v.ok ? t("comments.draftValid") : t(v.errorKey));
    setText($("commentsDraftPreview"), preview || "—");
    var post = $("commentsPostBtn");
    /* Post needs: a queue-chosen comment + valid draft + approval tick.
       Queue is not yet available, so selectedComment is null and this
       stays disabled — the gate is the point, not a bug. */
    if (post) post.disabled = !(selectedComment && v.ok && $("commentsApprove") && $("commentsApprove").checked);
  }
  function renderUpdated() {
    var line = $("commentsLastUpdatedLine");
    if (line) setText(line, lastRefreshAt ? t("comments.lastUpdated", { date: lastRefreshAt.toLocaleString(document.documentElement.lang === "bn" ? "bn-IN" : "en-IN") }) : "—");
  }
  function renderComments() {
    if (!root) return;
    renderStatus();
    renderTemplates();
    renderEmojiPicker();
    renderVideos();
    renderDraft();
    renderQueue();
    renderUpdated();
  }

  /* ---------------- comment queue (B1-NYA) ----------------
     GET /api/comments reads the D1 `comments` table, which is EMPTY
     until a comment sync runs (no code writes to it yet, registry G1
     open) — so an empty answer is an honest "Not yet synced", never
     invented comments. Rows: { comment_id, media_id, username, text,
     timestamp, reply_status, hidden, moderation_status }. */
  function queueRows(res) {
    if (!res || !res.res) return { status: "not_available", rows: [] };
    if (res.res.status === 404 || !res.res.ok) return { status: "not_available", rows: [] };
    var list = (res.data && Array.isArray(res.data.data)) ? res.data.data : null;
    if (list === null) return { status: "not_available", rows: [] };
    if (!list.length) return { status: "not_synced", rows: [] };
    return { status: "ready", rows: list };
  }
  function loadQueue() {
    if (!root) return Promise.resolve(false);
    return Promise.all([
      fetchJson(QUEUE_ENDPOINT + "?status=unanswered&limit=50"),
      fetchJson(QUEUE_ENDPOINT + "?status=all&limit=200")
    ]).then(function (rs) {
      queue = queueRows(rs[0]);
      queueAll = queueRows(rs[1]);
      renderQueue();
      return true;
    }).catch(function () {
      queue = { status: "not_available", rows: [] };
      queueAll = { status: "not_available", rows: [] };
      renderQueue();
      return false;
    });
  }
  function renderQueue() {
    if (!root) return;
    var statusEl = $("commentsQueueStatus");
    var listEl = $("commentsQueueList");
    var rateEl = $("commentsReplyRate");
    var topEl = $("commentsTopEngagers");
    if (statusEl) {
      if (queue.status === "ready") setText(statusEl, t("comments.queueCount", { n: queue.rows.length }));
      else if (queue.status === "not_synced") setText(statusEl, t("comments.queueEmpty"));
      else setText(statusEl, t("comments.queueNotAvailable"));
    }
    if (listEl) {
      listEl.textContent = "";
      queue.rows.forEach(function (c) {
        if (!c || !c.comment_id) return;
        var li = document.createElement("li");
        var who = document.createElement("strong");
        who.textContent = c.username ? "@" + c.username : "—";
        li.appendChild(who);
        var txt = document.createElement("span");
        txt.textContent = " " + (c.text || "");
        li.appendChild(txt);
        var meta = document.createElement("small");
        meta.className = "muted";
        meta.textContent = " " + (c.timestamp ? String(c.timestamp).slice(0, 10) : "");
        li.appendChild(meta);
        var rb = document.createElement("button");
        rb.type = "button"; rb.className = "btn btn-ghost";
        rb.textContent = t("comments.queueReply");
        rb.setAttribute("data-action", "reply"); rb.setAttribute("data-id", c.comment_id);
        li.appendChild(rb);
        var hb = document.createElement("button");
        hb.type = "button"; hb.className = "btn btn-ghost";
        hb.textContent = t("comments.queueHide");
        hb.setAttribute("data-action", "hide"); hb.setAttribute("data-id", c.comment_id);
        li.appendChild(hb);
        listEl.appendChild(li);
      });
    }
    /* Top engagers (#20) + reply rate (#41) from the same synced rows. */
    if (rateEl) {
      if (queueAll.status === "ready" && queueAll.rows.length) {
        var answered = queueAll.rows.filter(function (c) { return c && c.reply_status === "answered"; }).length;
        var pct = Math.round(answered / queueAll.rows.length * 1000) / 10;
        setText(rateEl, t("comments.replyRate", { pct: pct, a: answered, t: queueAll.rows.length }));
      } else {
        setText(rateEl, t("comments.replyRateEmpty"));
      }
    }
    if (topEl) {
      topEl.textContent = "";
      var counts = {};
      if (queueAll.status === "ready") {
        queueAll.rows.forEach(function (c) {
          if (c && c.username) counts[c.username] = (counts[c.username] || 0) + 1;
        });
      }
      var ranked = Object.keys(counts).map(function (u) { return { u: u, n: counts[u] }; })
        .sort(function (a, b) { return b.n - a.n; }).slice(0, 5);
      if (!ranked.length) {
        var li0 = document.createElement("li");
        li0.textContent = t("comments.topEngagersEmpty");
        topEl.appendChild(li0);
      } else {
        ranked.forEach(function (r) {
          var li = document.createElement("li");
          li.textContent = "@" + r.u + " · " + r.n;
          topEl.appendChild(li);
        });
      }
    }
    /* Moderation Hide enables only with a chosen comment; Unhide stays
       off — the Worker has no unhide call yet (hide is one-way today). */
    var hideBtn = $("commentsHideBtn");
    if (hideBtn) hideBtn.disabled = !selectedComment;
  }
  function hideComment(commentId) {
    if (!commentId) return Promise.resolve(false);
    return fetchJson(QUEUE_HIDE_ENDPOINT, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ comment_id: commentId })
    }).then(function (r) {
      var ok = !!(r.res && r.res.ok && r.data && r.data.ok);
      var status = $("commentsDraftStatus");
      if (ok) {
        if (selectedComment && selectedComment.comment_id === commentId) {
          selectedComment = null; renderDraft();
        }
        if (status) setText(status, t("comments.queueHidden"));
        loadQueue();
      } else if (status) setText(status, t("comments.queueHideFailed"));
      return ok;
    }).catch(function () {
      var status = $("commentsDraftStatus");
      if (status) setText(status, t("comments.queueHideFailed"));
      return false;
    });
  }

  /* ---------------- refresh: per-video list from the real media endpoint ---------------- */
  function refreshComments() {
    if (!root) return Promise.resolve(false);
    loadQueue();
    return fetchJson("/api/media?limit=25").then(function (r) {
      if (r.res && r.res.ok && r.data && Array.isArray(r.data.media)) {
        videoItems = r.data.media.filter(function (m) { return m && m.id; });
        lastRefreshAt = new Date();
      } else if (r.res && r.res.status === 401) {
        videoItems = [];
        var state = $("commentsVideoState");
        if (state) setText(state, t("comments.scopeNotConnected"));
        lastRefreshAt = new Date();
      } else {
        videoItems = [];
        lastRefreshAt = new Date();
      }
      renderComments();
      return true;
    }).catch(function () {
      videoItems = [];
      lastRefreshAt = new Date();
      renderComments();
      return false;
    });
  }

  /* ---------------- wiring ---------------- */
  function wire() {
    if (wired || !root) return;
    wired = true;
    var toggle = $("commentsAutoToggle");
    if (toggle) toggle.addEventListener("change", function () {
      settings.enabled = toggle.checked; /* user turning it on = the user saying so */
      saveSettings();
      renderStatus();
    });
    Array.prototype.forEach.call(root.querySelectorAll('input[name="commentsMode"]'), function (r) {
      r.checked = r.value === settings.mode;
      r.addEventListener("change", function () {
        settings.mode = r.value;
        saveSettings();
        renderDraft();
      });
    });
    Array.prototype.forEach.call(root.querySelectorAll('input[name="commentsScope"]'), function (r) {
      r.checked = r.value === settings.scope;
      r.addEventListener("change", function () {
        settings.scope = r.value;
        saveSettings();
        renderVideos();
      });
    });
    var cap = $("commentsCapPerMinute");
    if (cap) {
      cap.value = String(settings.capPerMinute);
      cap.addEventListener("change", function () {
        settings.capPerMinute = clampCap(cap.value, CAP_MIN, CAP_MAX, CAP_DEFAULT);
        cap.value = String(settings.capPerMinute);
        saveSettings();
      });
    }
    var gap = $("commentsCapGap");
    if (gap) {
      gap.value = String(settings.gapSeconds);
      gap.addEventListener("change", function () {
        settings.gapSeconds = clampCap(gap.value, GAP_MIN, GAP_MAX, GAP_DEFAULT);
        gap.value = String(settings.gapSeconds);
        saveSettings();
      });
    }
    var add = $("commentsAddTemplate");
    if (add) add.addEventListener("click", function () {
      var kw = $("commentsNewKeyword");
      var reply = $("commentsNewReply");
      var matchType = $("commentsNewMatchType");
      var fallback = $("commentsNewFallback");
      var v = validateReply(reply ? reply.value : "", "text_only", []);
      if (!kw || !kw.value.trim() || !v.ok) {
        setText($("commentsDraftStatus"), v.ok ? t("comments.draftErrorEmpty") : t(v.errorKey));
        return;
      }
      templates.push({
        id: "tpl-" + Date.now().toString(36) + "-" + templates.length,
        keyword: kw.value.trim(),
        match_type: matchType ? matchType.value : "contains",
        reply: reply.value.trim(),
        fallback: !!(fallback && fallback.checked),
        enabled: true,
        priority: templates.length + 1,
        reply_mode: settings.mode,
        emojis: pickedEmojis.slice(0, MAX_EMOJIS)
      });
      saveTemplates();
      if (kw) kw.value = "";
      if (reply) reply.value = "";
      if (fallback) fallback.checked = false;
      renderTemplates();
    });
    var draft = $("commentsDraftText");
    if (draft) draft.addEventListener("input", renderDraft);
    var approve = $("commentsApprove");
    if (approve) approve.addEventListener("change", renderDraft);
    var post = $("commentsPostBtn");
    if (post) post.addEventListener("click", function () {
      var status = $("commentsDraftStatus");
      if (!selectedComment) { setText(status, t("comments.draftNeedsComment")); return; }
      if (!approve || !approve.checked) { setText(status, t("comments.draftNeedsApproval")); return; }
      var text = draft ? draft.value : "";
      if (settings.mode === "emoji_only") text = "";
      else if (settings.mode === "text_emoji") text = (text ? text + " " : "") + pickedEmojis.slice(0, MAX_EMOJIS).join("");
      post.disabled = true;
      postReply(selectedComment.comment_id, text).then(function (r) {
        if (r.ok) {
          setText(status, t("comments.draftSent"));
          if (draft) draft.value = "";
          if (approve) approve.checked = false;
          pickedEmojis = [];
        } else {
          setText(status, t(r.errorKey || "comments.draftFailed"));
        }
        renderComments();
      });
    });
    /* Queue actions (B1-NYA): Reply picks the comment for the draft;
       Hide posts POST /api/comments/hide. Unhide stays disabled — the
       Worker has no unhide call yet. No delete button is created
       anywhere in this section. */
    var qList = $("commentsQueueList");
    if (qList) qList.addEventListener("click", function (e) {
      var b = e.target && e.target.closest ? e.target.closest("button[data-action]") : null;
      if (!b) return;
      var id = b.getAttribute("data-id");
      if (b.getAttribute("data-action") === "reply") {
        var c = null;
        queue.rows.forEach(function (r) { if (r && r.comment_id === id) c = r; });
        if (c) {
          selectedComment = c; renderDraft();
          var d = $("commentsDraftText"); if (d) d.focus();
        }
      } else if (b.getAttribute("data-action") === "hide") {
        hideComment(id);
      }
    });
    var hideBtn = $("commentsHideBtn");
    if (hideBtn) hideBtn.addEventListener("click", function () {
      if (selectedComment) hideComment(selectedComment.comment_id);
    });
  }

  function mountComments(rootEl, helpersIn) {
    root = rootEl || document.getElementById("commentsSection");
    if (helpersIn) helpers = helpersIn;
    if (!root) return false;
    wire();
    renderComments();
    /* W2 fix: load the per-video list on mount (GET /api/media), like
       B4/B5 do on mount. showTab() only calls mount, never refresh, so
       without this the list stays on "Loading your videos…" until the
       30-minute background refresh. 401 -> honest "not connected" state. */
    refreshComments();
    /* W2 bridge (B3 -> B6): hydrate Automation's "Chosen videos" from the
       selection already stored by B3, so a stored pick is not lost. */
    if (window.AutomationSafety && typeof window.AutomationSafety.setSelectedVideos === "function") window.AutomationSafety.setSelectedVideos(settings.selectedMediaIds);
    return true;
  }

  /* Expose for the integrator (app.js) and for tests. */
  window.mountComments = mountComments;
  window.refreshComments = refreshComments;
  window.renderComments = renderComments;
  window.CommentsB3 = {
    mount: mountComments,
    refresh: refreshComments,
    render: renderComments,
    matchTemplate: matchTemplate,
    composeReply: composeReply,
    validateReply: validateReply,
    resolveEmojis: resolveEmojis,
    postReply: postReply,
    /* Test-only hook: select a comment the way the future queue will. */
    selectComment: function (c) { selectedComment = c || null; renderDraft(); }
  };
})();

/* ==================================================================
   B9 integration — B4-trends (section.js, inlined verbatim; logic unchanged)
   ================================================================== */
/* B4 Trends — "Signal-based suggestions" fragment.
   Integrator: load after app.js, then call mountTrends() once the
   section markup (section.html) is in the DOM. Uses the shared
   helpers from app.js (fetchJson, t, fmt, setText) when they exist;
   local fallbacks below only mirror those helpers, they never
   invent data. No innerHTML anywhere — textContent / createElement
   only, like app.js. No demo data, no hardcoded numbers or accounts:
   only the logged-in account's own data is ever shown.
   Data: GET /api/media (own posts) + GET /api/profile.
   Rules (A1 §3(4), A4 §4, ADDENDUM 15:03):
   - a suggestion is NEVER shown without a verified real link;
     only https + instagram.com /reel/ or /p/, facebook.com, fb.watch.
   - match_score is the A4 formula without the watched-account term,
     capped at 100, always a probability estimate with reasons,
     never a guarantee.
   - song signalScore = 0.5xER + 0.3xSample + 0.2xRecency (A4 §4.3);
     no audio name in a caption => no song suggestion.
   - Recreate: hook, REEL 9:16, 15-30s, at most 5 tags, 5 steps,
     no copy / download / re-upload step.
   - Muse reply is on-request only: draft -> user approval ->
     POST /api/comments/reply with approved:true. No comment-list
     endpoint exists, so no comment list is shown (no fake comments).
   - The dashboard's automatic reply is separate and is NOT set up
     in this section. */

(function () {
  "use strict";

  var API_BASE_FALLBACK = "https://next-viral-api.next-viral.workers.dev";
  var OWN_MEDIA_LIMIT = 25;
  var REF_MAX = 20;
  var SONG_MAX = 5;
  var NICHE_MAX = 6;
  var NICHE_MIN_POSTS = 3;

  /* ---- i18n: local copy of i18n.json (trends.*). The integrator
     merges i18n.json into app.js STRINGS; tTrends() prefers the
     global t() when the key exists there, else this copy. ---- */
  var LOCAL_STRINGS = {
    en: {
      "trends.b2n.hookNote": "First line of the caption: a question, a number, or plain text. Median engagement (likes + comments) per group — correlation only, never a guarantee.",
      "trends.b2n.hookNumber": "Has a number",
      "trends.b2n.hookPlain": "Plain text",
      "trends.b2n.hookQuestion": "Question (?)",
      "trends.b2n.hookTitle": "Caption hook check",
      "trends.b2n.noPosts": "No posts to analyse yet.",
      "trends.b2n.notEnough": "Not enough data — at least 2 posts are needed in a group.",
      "trends.b2n.shareLastMonth": "Last month",
      "trends.b2n.shareNote": "Reels’ share of all likes + comments, this month vs last month (IST months, from your 25 most recent posts).",
      "trends.b2n.shareOther": "Other posts",
      "trends.b2n.shareReels": "Reels",
      "trends.b2n.shareThisMonth": "This month",
      "trends.b2n.shareTitle": "Reels share of engagement",
      "trends.updated": "Last updated: {date}",
      "trends.loading": "Loading suggestions…",
      "trends.notConnected": "Connect Instagram to see suggestions based on your own posts.",
      "trends.notYetAvailable": "Not yet available",
      "trends.next.empty": "No own reels to analyse yet. Publish a reel first — suggestions will appear here.",
      "trends.next.whyBest": "Highest likes + comments per post among your recent reels.",
      "trends.next.whyFormat": "Reel is your best format by median engagement rate.",
      "trends.next.whyLabel": "Why",
      "trends.next.typeLabel": "Type",
      "trends.next.songLabel": "Song",
      "trends.next.makeNext": "Make next",
      "trends.next.noSong": "No song named in your captions, so no song is suggested here.",
      "trends.ref.empty": "No reference reels available right now.",
      "trends.ref.likesComments": "{likes} likes · {comments} comments",
      "trends.ref.recreateBtn": "See recreate plan",
      "trends.scoreLabel": "Fit score",
      "trends.reasonsLabel": "Why this score",
      "trends.reason.sharedTag": "Shares a hashtag with your posts",
      "trends.reason.sameFormat": "Matches your best format (reel)",
      "trends.reason.higherEngagement": "Likes + comments above your average",
      "trends.reason.recent": "Posted within the last 30 days",
      "trends.songs.empty": "No song suggestions yet.",
      "trends.songs.noAudioNamed": "No audio name was found in any caption, so no song suggestion is shown.",
      "trends.songs.posts": "{n} posts",
      "trends.songs.signalScore": "Signal score",
      "trends.songs.confidence": "Confidence",
      "trends.songs.confidenceLow": "low",
      "trends.songs.confidenceMedium": "medium",
      "trends.songs.confidenceHigh": "high",
      "trends.songs.audioInReel": "Audio in this reel",
      "trends.songs.topTags": "Top hashtags with it",
      "trends.recreate.empty": "Choose a reference video above to see its recreate plan.",
      "trends.recreate.hook": "Hook",
      "trends.recreate.hookText": "Start with the strongest moment — say the result in the first 3 seconds.",
      "trends.recreate.format": "Format",
      "trends.recreate.formatValue": "REEL, vertical 9:16",
      "trends.recreate.length": "Length",
      "trends.recreate.lengthValue": "15–30 seconds (suggestion only)",
      "trends.recreate.captionDraft": "Caption draft",
      "trends.recreate.captionDraftText": "[your topic] — my take on it.",
      "trends.recreate.stepsTitle": "5 steps",
      "trends.recreate.step1": "Open with the hook — the result first.",
      "trends.recreate.step2": "Shoot it in your own style.",
      "trends.recreate.step3": "Use your own audio or voiceover, or licensed audio.",
      "trends.recreate.step4": "Write the caption in your own words.",
      "trends.recreate.step5": "Post it, then check the result here.",
      "trends.recreate.noCopyNote": "No download, re-upload or copy step is included.",
      "trends.recreate.refGone": "Reference no longer available.",
      "trends.niche.empty": "Not enough posts yet to find a niche (at least 3 posts sharing a theme are needed).",
      "trends.niche.posts": "{n} posts",
      "trends.niche.medianEr": "Median engagement rate",
      "trends.niche.vsAccount": "vs account median",
      "trends.gap.title": "Content gaps",
      "trends.gap.subtitle": "Niches that perform above your account median but have only a few of your posts so far.",
      "trends.gap.suggestion": "Try making a video in this style and see how it does.",
      "trends.gap.hypothesis": "Hypothesis — test it and see, not a certainty",
      "trends.gap.empty": "Not enough posts to form a niche yet.",
      "trends.gap.none": "No content gaps found — your best-performing niches already have several posts.",
      "trends.niche.trendSignal": "Trend signal",
      "trends.niche.trendNone": "none",
      "trends.niche.trendWeak": "weak",
      "trends.growth.notYet": "Not yet synced — daily snapshot history is needed for a growth rate. No growth rate is guessed here.",
      "trends.lang.notYet": "Not yet available — audience demographics could not be read yet.",
      "trends.lang.estimateNote": "City-to-language is an estimate only, never a certainty.",
      "trends.muse.needsCommentId": "A comment ID is needed first.",
      "trends.muse.needsApproval": "Approval is required — tick the approval box before posting.",
      "trends.muse.invalidDraft": "The draft must be 1–500 characters, with no link and no follow/like request.",
      "trends.muse.sent": "Reply posted.",
      "trends.muse.failed": "Could not post the reply. Nothing was posted.",
      "trends.viewReel": "Watch the reel"
    },
    bn: {
      "trends.b2n.hookNote": "ক্যাপশনের প্রথম লাইন: প্রশ্ন, সংখ্যা, না সাধারণ লেখা। প্রতি গ্রুপে মিডিয়ান এনগেজমেন্ট (লাইক + কমেন্ট) — শুধু সম্পর্ক, গ্যারান্টি নয়।",
      "trends.b2n.hookNumber": "সংখ্যা আছে",
      "trends.b2n.hookPlain": "সাধারণ লেখা",
      "trends.b2n.hookQuestion": "প্রশ্ন (?)",
      "trends.b2n.hookTitle": "ক্যাপশনের শুরুর লাইন",
      "trends.b2n.noPosts": "বিশ্লেষণের মতো এখনো কোনো পোস্ট নেই।",
      "trends.b2n.notEnough": "যথেষ্ট ডেটা নেই — একটি গ্রুপে অন্তত ২টি পোস্ট লাগবে।",
      "trends.b2n.shareLastMonth": "গত মাস",
      "trends.b2n.shareNote": "এই মাস বনাম গত মাসে সব লাইক + কমেন্টের মধ্যে রিলের ভাগ (IST মাস, আপনার ২৫টি সাম্প্রতিক পোস্ট থেকে)।",
      "trends.b2n.shareOther": "অন্য পোস্ট",
      "trends.b2n.shareReels": "রিল",
      "trends.b2n.shareThisMonth": "এই মাস",
      "trends.b2n.shareTitle": "এনগেজমেন্টে রিলের ভাগ",
      "trends.updated": "সর্বশেষ আপডেট: {date}",
      "trends.loading": "পরামর্শ লোড হচ্ছে…",
      "trends.notConnected": "আপনার নিজের পোস্টের ভিত্তিতে পরামর্শ দেখতে Instagram সংযুক্ত করুন।",
      "trends.notYetAvailable": "এখনো উপলভ্য নয়",
      "trends.next.empty": "বিশ্লেষণের মতো নিজের কোনো রিল এখনো নেই। আগে একটি রিল পোস্ট করুন — পরামর্শ এখানে দেখা যাবে।",
      "trends.next.whyBest": "সাম্প্রতিক রিলগুলোর মধ্যে লাইক + কমেন্ট সবচেয়ে বেশি।",
      "trends.next.whyFormat": "মধ্যমা এনগেজমেন্ট রেটে রিল আপনার সেরা ফরম্যাট।",
      "trends.next.whyLabel": "কেন",
      "trends.next.typeLabel": "ধরন",
      "trends.next.songLabel": "গান",
      "trends.next.makeNext": "পরেরটি বানান",
      "trends.next.noSong": "আপনার ক্যাপশনে কোনো গানের নাম নেই, তাই এখানে গানের পরামর্শ দেওয়া হচ্ছে না।",
      "trends.ref.empty": "এই মুহূর্তে কোনো রেফারেন্স রিল পাওয়া যাচ্ছে না।",
      "trends.ref.likesComments": "{likes} লাইক · {comments} কমেন্ট",
      "trends.ref.recreateBtn": "রিক্রিয়েট পরিকল্পনা দেখুন",
      "trends.scoreLabel": "ফিট স্কোর",
      "trends.reasonsLabel": "এই স্কোরের কারণ",
      "trends.reason.sharedTag": "আপনার পোস্টের সঙ্গে হ্যাশট্যাগ মিলেছে",
      "trends.reason.sameFormat": "আপনার সেরা ফরম্যাটের (রিল) সঙ্গে মিলেছে",
      "trends.reason.higherEngagement": "লাইক + কমেন্ট আপনার গড়ের চেয়ে বেশি",
      "trends.reason.recent": "গত ৩০ দিনের ভিতরে পোস্ট করা",
      "trends.songs.empty": "এখনো গানের পরামর্শ নেই।",
      "trends.songs.noAudioNamed": "কোনো ক্যাপশনে অডিওর নাম পাওয়া যায়নি, তাই গানের পরামর্শ দেখানো হচ্ছে না।",
      "trends.songs.posts": "{n}টি পোস্ট",
      "trends.songs.signalScore": "সংকেত স্কোর",
      "trends.songs.confidence": "আস্থা",
      "trends.songs.confidenceLow": "কম",
      "trends.songs.confidenceMedium": "মাঝারি",
      "trends.songs.confidenceHigh": "বেশি",
      "trends.songs.audioInReel": "এই রিলের অডিও",
      "trends.songs.topTags": "এর সঙ্গে শীর্ষ হ্যাশট্যাগ",
      "trends.recreate.empty": "রিক্রিয়েট পরিকল্পনা দেখতে উপরে একটি রেফারেন্স ভিডিও বেছে নিন।",
      "trends.recreate.hook": "হুক",
      "trends.recreate.hookText": "সবচেয়ে শক্ত মুহূর্ত দিয়ে শুরু করুন — প্রথম ৩ সেকেন্ডে ফলাফল বলুন।",
      "trends.recreate.format": "ফরম্যাট",
      "trends.recreate.formatValue": "REEL, ভার্টিকাল ৯:১৬",
      "trends.recreate.length": "দৈর্ঘ্য",
      "trends.recreate.lengthValue": "১৫–৩০ সেকেন্ড (শুধু পরামর্শ)",
      "trends.recreate.captionDraft": "ক্যাপশনের খসড়া",
      "trends.recreate.captionDraftText": "[your topic] — my take on it.",
      "trends.recreate.stepsTitle": "৫টি ধাপ",
      "trends.recreate.step1": "হুক দিয়ে শুরু করুন — ফলাফল আগে।",
      "trends.recreate.step2": "আপনার নিজের স্টাইলে শুট করুন।",
      "trends.recreate.step3": "নিজের অডিও বা ভয়েসওভার, অথবা লাইসেন্স-করা অডিও ব্যবহার করুন।",
      "trends.recreate.step4": "ক্যাপশন নিজের ভাষায় লিখুন।",
      "trends.recreate.step5": "পোস্ট করুন, তারপর এখানে ফল দেখুন।",
      "trends.recreate.noCopyNote": "এতে ডাউনলোড, আবার আপলোড বা কপির কোনো ধাপ নেই।",
      "trends.recreate.refGone": "রেফারেন্সটি আর পাওয়া যাচ্ছে না।",
      "trends.niche.empty": "নিশ খুঁজতে এখনো যথেষ্ট পোস্ট নেই (একই থিমে অন্তত ৩টি পোস্ট লাগে)।",
      "trends.niche.posts": "{n}টি পোস্ট",
      "trends.niche.medianEr": "মধ্যমা এনগেজমেন্ট রেট",
      "trends.niche.vsAccount": "অ্যাকাউন্টের মধ্যমার তুলনায়",
      "trends.gap.title": "কনটেন্ট গ্যাপ",
      "trends.gap.subtitle": "যেসব নিশ আপনার অ্যাকাউন্টের মধ্যমার চেয়ে ভালো চলছে, অথচ সেখানে আপনার পোস্ট এখনো অল্প।",
      "trends.gap.suggestion": "এই ধরনের ভিডিও বানিয়ে দেখতে পারো।",
      "trends.gap.hypothesis": "Hypothesis — পরীক্ষা করে দেখো, নিশ্চয়তা নয়",
      "trends.gap.empty": "এখনো নিশ তৈরি হওয়ার মতো যথেষ্ট পোস্ট নেই।",
      "trends.gap.none": "কোনো কনটেন্ট গ্যাপ পাওয়া যায়নি — আপনার ভালো চলা নিশগুলোতে ইতিমধ্যেই বেশ কয়েকটি পোস্ট আছে।",
      "trends.niche.trendSignal": "ট্রেন্ড সংকেত",
      "trends.niche.trendNone": "নেই",
      "trends.niche.trendWeak": "দুর্বল",
      "trends.growth.notYet": "এখনো সিঙ্ক হয়নি — গ্রোথ হারের জন্য দৈনিক স্ন্যাপশটের ইতিহাস দরকার। এখানে কোনো গ্রোথ হার অনুমান করা হয় না।",
      "trends.lang.notYet": "এখনো উপলভ্য নয় — দর্শকের ডেমোগ্রাফিক্স এখনো পড়া যায়নি।",
      "trends.lang.estimateNote": "শহর থেকে ভাষা অনুমান মাত্র, নিশ্চয়তা নয়।",
      "trends.muse.needsCommentId": "আগে একটি কমেন্ট ID দরকার।",
      "trends.muse.needsApproval": "অনুমোদন দরকার — পোস্ট করার আগে অনুমোদনের বাক্সে টিক দিন।",
      "trends.muse.invalidDraft": "খসড়া ১–৫০০ অক্ষরের হতে হবে, লিংক বা ফলো/লাইক চাওয়া চলবে না।",
      "trends.muse.sent": "রিপ্লাই পোস্ট হয়েছে।",
      "trends.muse.failed": "রিপ্লাই পোস্ট করা যায়নি। কিছুই পোস্ট হয়নি।",
      "trends.viewReel": "রিলটি দেখুন"
    }
  };

  /* Static (markup) strings, so the fragment is self-contained even
     before i18n.json is merged into app.js STRINGS. */
  Object.assign(LOCAL_STRINGS.en, {
    "trends.title": "Signal-based suggestions",
    "trends.subtitle": "Ideas for your next video, worked out from your own posts. Scores are probability estimates with reasons — never a guarantee.",
    "trends.probabilityNote": "Every score is a 0–100 estimate of fit, with its reasons shown. It is not a promise of views or growth.",
    "trends.next.title": "Your next video",
    "trends.next.subtitle": "From your own videos: which of your videos is performing best, what type to make next, and which song to use — each with its real link.",
    "trends.next.bestVideo": "Your best-performing video so far",
    "trends.ref.title": "Reference videos to learn from",
    "trends.ref.subtitle": "No reference reels are available right now — no other account is shown here. Only reels with a verified real link are shown — a suggestion without a link is never shown.",
    "trends.ref.filterAll": "All",
    "trends.ref.filterHashtag": "Shared hashtag",
    "trends.songs.title": "Song ideas",
    "trends.songs.subtitle": "Songs named in your own reel captions, ranked by signal. A song is only shown with the real reel it was heard in.",
    "trends.recreate.title": "Recreate plan",
    "trends.recreate.subtitle": "Your own version of the reference — never a copy of its caption, never a download.",
    "trends.comp.title": "Comparison",
    "trends.comp.unavailable": "Public data for @{u} is unavailable right now.",
    "trends.niche.title": "Your niche, from your own posts",
    "trends.niche.subtitle": "Clusters of your posts by format and hashtag or caption word. A cluster needs at least 3 posts.",
    "trends.growth.title": "Growth plan and forecast",
    "trends.growth.planTitle": "Growth plan calculator",
    "trends.growth.target": "Target followers",
    "trends.growth.calculate": "Calculate",
    "trends.growth.forecastTitle": "Forecast by date",
    "trends.growth.forecastNote": "A forecast needs your daily follower history (at least 7 days). It shows a slow / medium / fast range with the date — never a single guaranteed number.",
    "trends.lang.title": "Audience language and time",
    "trends.muse.title": "Ask Muse to reply (on request only)",
    "trends.muse.subtitle": "Muse drafts a reply, you approve it, and only then is it posted. Nothing here replies automatically.",
    "trends.muse.notYetComments": "Choose a comment from the queue in Comments, or paste a comment ID from Instagram to reply to one comment. No comments are shown here, and none are invented.",
    "trends.muse.commentId": "Comment ID",
    "trends.muse.commentIdHint": "Copy the comment ID from Instagram. Without it, no reply can be sent.",
    "trends.muse.draft": "Reply draft",
    "trends.muse.draftHint": "1–500 characters. No links, and no asking for follows or likes.",
    "trends.muse.approve": "I approve posting this reply as written.",
    "trends.muse.send": "Post approved reply",
    "trends.muse.noAutoNote": "This is separate from the dashboard's automatic reply, which stays off unless you turn it on for one chosen video. Automatic replies are never set up in this section.",
    "trends.comp.add": "Add",
    "trends.comp.addHint": "Add an account to compare with — only accounts you add are shown.",
    "trends.comp.addLabel": "Instagram username",
    "trends.comp.avgComments": "Avg comments/post: {n}",
    "trends.comp.avgLikes": "Avg likes/post: {n}",
    "trends.comp.cadence": "{n} posts/week",
    "trends.comp.cadenceNone": "Cadence needs at least 2 posts over a week.",
    "trends.comp.empty": "No accounts added yet — your own account is shown on the Dashboard.",
    "trends.comp.exists": "That account is already in your watchlist.",
    "trends.comp.followers": "{n} followers",
    "trends.comp.invalid": "Enter a valid Instagram username (letters, numbers, dots, underscores).",
    "trends.comp.postsShown": "{n} recent posts",
    "trends.comp.remove": "Remove",
    "trends.comp.you": "You: {n} followers",
    "trends.growth.forecast30": "In 30 days: {slow}–{fast} followers",
    "trends.growth.invalidTarget": "Enter a target above your current followers.",
    "trends.growth.needDays": "Not yet synced — at least 7 days of snapshot history are needed for a plan.",
    "trends.growth.noGrowth": "No follower growth in the history so far — a plan needs a positive daily rate.",
    "trends.growth.planDate": "around {date}",
    "trends.growth.planDays": "{min}–{max} days to reach {target} (fast–slow range, not a guarantee)"
  });
  Object.assign(LOCAL_STRINGS.bn, {
    "trends.title": "সংকেত-ভিত্তিক পরামর্শ",
    "trends.subtitle": "আপনার পরের ভিডিওর ধারণা — আপনার নিজের পোস্ট থেকে হিসাব করা। স্কোর সম্ভাবনার হিসাব, কারণসহ — নিশ্চয়তা নয়।",
    "trends.probabilityNote": "প্রতিটি স্কোর ০–১০০-এর মধ্যে ফিটের হিসাব, কারণসহ দেখানো হয়। এটি ভিউ বা গ্রোথের প্রতিশ্রুতি নয়।",
    "trends.next.title": "আপনার পরের ভিডিও",
    "trends.next.subtitle": "আপনার নিজের ভিডিও থেকে: কোন ভিডিও সবচেয়ে ভালো চলছে, পরেরটি কিরকম টাইপের বানালে ভালো, কোন গান — প্রতিটির সঙ্গে আসল লিংক।",
    "trends.next.bestVideo": "এখন পর্যন্ত আপনার সেরা ভিডিও",
    "trends.ref.title": "শেখার মতো রেফারেন্স ভিডিও",
    "trends.ref.subtitle": "এখন কোনো রেফারেন্স রিল পাওয়া যাচ্ছে না — এখানে অন্য কোনো অ্যাকাউন্ট দেখানো হয় না। শুধু যাচাই করা আসল লিংকসহ রিল দেখানো হয় — লিংক ছাড়া কোনো পরামর্শ দেখানো হয় না।",
    "trends.ref.filterAll": "সব",
    "trends.ref.filterHashtag": "মিলে যাওয়া হ্যাশট্যাগ",
    "trends.songs.title": "গানের ধারণা",
    "trends.songs.subtitle": "আপনার নিজের রিলের ক্যাপশনে যে গানের নাম আছে, সংকেত অনুযায়ী সাজানো। গান শুধু সেই আসল রিলের লিংকসহ দেখানো হয়, যেখানে সেটি শোনা গেছে।",
    "trends.recreate.title": "রিক্রিয়েট পরিকল্পনা",
    "trends.recreate.subtitle": "রেফারেন্সের আপনার নিজের সংস্করণ — ক্যাপশন কপি নয়, ডাউনলোড নয়।",
    "trends.comp.title": "তুলনা",
    "trends.comp.unavailable": "@{u}-এর পাবলিক তথ্য এখন দেখা যাচ্ছে না।",
    "trends.niche.title": "আপনার নিজের পোস্ট থেকে নিশ",
    "trends.niche.subtitle": "ফরম্যাট ও হ্যাশট্যাগ বা ক্যাপশন-শব্দ অনুযায়ী আপনার পোস্টের গুচ্ছ। একটি গুচ্ছে অন্তত ৩টি পোস্ট লাগে।",
    "trends.growth.title": "গ্রোথ পরিকল্পনা ও পূর্বাভাস",
    "trends.growth.planTitle": "গ্রোথ পরিকল্পনা ক্যালকুলেটর",
    "trends.growth.target": "লক্ষ্য ফলোয়ার",
    "trends.growth.calculate": "হিসাব করুন",
    "trends.growth.forecastTitle": "তারিখ-ভিত্তিক পূর্বাভাস",
    "trends.growth.forecastNote": "পূর্বাভাসের জন্য আপনার দৈনিক ফলোয়ার-ইতিহাস দরকার (অন্তত ৭ দিন)। ধীর / মাঝারি / দ্রুত — এই রেঞ্জ তারিখসহ দেখানো হবে, একটি নিশ্চিত সংখ্যা নয়।",
    "trends.lang.title": "দর্শকের ভাষা ও সময়",
    "trends.muse.title": "Muse-কে রিপ্লাই দিতে বলুন (শুধু আপনার কথায়)",
    "trends.muse.subtitle": "Muse খসড়া করবে, আপনি অনুমোদন দিলে তবেই পোস্ট হবে। এখানে কিছুই স্বয়ংক্রিয়ভাবে রিপ্লাই দেয় না।",
    "trends.muse.notYetComments": "Comments-এর কিউ থেকে একটি কমেন্ট বাছুন, বা Instagram থেকে কমেন্টের ID এখানে বসিয়ে একটি কমেন্টে রিপ্লাই দিন। এখানে কোনো কমেন্ট দেখানো হয় না, আর বানানো হয় না।",
    "trends.muse.commentId": "কমেন্ট ID",
    "trends.muse.commentIdHint": "কমেন্ট ID Instagram থেকে কপি করুন। এটি ছাড়া কোনো রিপ্লাই পাঠানো যাবে না।",
    "trends.muse.draft": "রিপ্লাইয়ের খসড়া",
    "trends.muse.draftHint": "১–৫০০ অক্ষর। লিংক নয়, ফলো বা লাইক চাওয়া নয়।",
    "trends.muse.approve": "এই রিপ্লাইটি যেমন লেখা আছে, তেমন পোস্ট করার অনুমোদন দিচ্ছি।",
    "trends.muse.send": "অনুমোদিত রিপ্লাই পোস্ট করুন",
    "trends.muse.noAutoNote": "এটি ড্যাশবোর্ডের স্বয়ংক্রিয় রিপ্লাই থেকে আলাদা — সেটি বন্ধই থাকে, যতক্ষণ না আপনি একটি বাছা ভিডিওর জন্য চালু করেন। স্বয়ংক্রিয় রিপ্লাই এই সেকশনে বসানো হয় না।",
    "trends.comp.add": "যোগ করুন",
    "trends.comp.addHint": "তুলনা করতে একটি অ্যাকাউন্ট যোগ করুন — শুধু আপনার যোগ করা অ্যাকাউন্টই দেখানো হবে।",
    "trends.comp.addLabel": "Instagram ইউজারনেম",
    "trends.comp.avgComments": "পোস্ট-প্রতি গড় কমেন্ট: {n}",
    "trends.comp.avgLikes": "পোস্ট-প্রতি গড় লাইক: {n}",
    "trends.comp.cadence": "সপ্তাহে {n}টি পোস্ট",
    "trends.comp.cadenceNone": "ক্যাডেন্সের জন্য অন্তত এক সপ্তাহে ২টি পোস্ট দরকার।",
    "trends.comp.empty": "এখনো কোনো অ্যাকাউন্ট যোগ করা হয়নি — আপনার নিজের অ্যাকাউন্ট ড্যাশবোর্ডে দেখানো হয়।",
    "trends.comp.exists": "ওই অ্যাকাউন্টটি ইতিমধ্যে আপনার ওয়াচলিস্টে আছে।",
    "trends.comp.followers": "{n} ফলোয়ার",
    "trends.comp.invalid": "সঠিক Instagram ইউজারনেম লিখুন (অক্ষর, সংখ্যা, ডট, আন্ডারস্কোর)।",
    "trends.comp.postsShown": "সাম্প্রতিক {n}টি পোস্ট",
    "trends.comp.remove": "সরান",
    "trends.comp.you": "আপনি: {n} ফলোয়ার",
    "trends.growth.forecast30": "৩০ দিনে: {slow}–{fast} ফলোয়ার",
    "trends.growth.invalidTarget": "বর্তমান ফলোয়ারের চেয়ে বেশি লক্ষ্য লিখুন।",
    "trends.growth.needDays": "এখনো সিঙ্ক হয়নি — পরিকল্পনার জন্য অন্তত ৭ দিনের স্ন্যাপশট-ইতিহাস দরকার।",
    "trends.growth.noGrowth": "এখনো পর্যন্ত ইতিহাসে ফলোয়ার বাড়েনি — পরিকল্পনার জন্য ধনাত্মক দৈনিক হার দরকার।",
    "trends.growth.planDate": "আনুমানিক {date}",
    "trends.growth.planDays": "{target}-এ পৌঁছাতে {min}–{max} দিন (দ্রুত–ধীর রেঞ্জ, নিশ্চয়তা নয়)"
  });

  var lang = "en";
  try {
    var savedLang = window.localStorage.getItem("nv-lang");
    if (savedLang === "bn" || savedLang === "en") lang = savedLang;
  } catch (e) { /* stay on EN */ }

  function tTrends(key, vars) {
    /* Prefer the shared t() from app.js once i18n.json is merged
       into STRINGS; fall back to the local copy above. */
    try {
      if (typeof t === "function") {
        var s = t(key, vars);
        if (s && s !== key) return s;
      }
    } catch (e) { /* fall through to local copy */ }
    var dict = LOCAL_STRINGS[lang] || LOCAL_STRINGS.en;
    var out = dict[key] || LOCAL_STRINGS.en[key] || key;
    if (vars) {
      for (var k in vars) {
        if (Object.prototype.hasOwnProperty.call(vars, k)) {
          out = out.replace("{" + k + "}", String(vars[k]));
        }
      }
    }
    return out;
  }

  function fmtNum(n) {
    try {
      if (typeof fmt === "function") return fmt(n);
    } catch (e) { /* fall through */ }
    return typeof n === "number" ? n.toLocaleString("en-US") : "—";
  }

  function setTxt(node, text) {
    if (node) node.textContent = text;
  }

  function fetchJsonShared(path, opts) {
    if (typeof fetchJson === "function") return fetchJson(path, opts);
    var ctrl = new AbortController();
    var timer = setTimeout(function () { ctrl.abort(); }, 30000);
    var base = (typeof API_BASE === "string" && API_BASE) ? API_BASE : API_BASE_FALLBACK;
    return fetch(base + path, Object.assign({ credentials: "include", signal: ctrl.signal }, opts || {}))
      .then(function (res) {
        return res.json().catch(function () { return {}; }).then(function (data) {
          return { res: res, data: data };
        });
      })
      .finally(function () { clearTimeout(timer); });
  }

  /* ---- small pure helpers (A4) ---- */
  function median(nums) {
    var a = nums.filter(function (n) { return typeof n === "number" && isFinite(n); }).sort(function (x, y) { return x - y; });
    if (!a.length) return null;
    var mid = Math.floor(a.length / 2);
    return a.length % 2 ? a[mid] : (a[mid - 1] + a[mid]) / 2;
  }
  function mean(nums) {
    var a = nums.filter(function (n) { return typeof n === "number" && isFinite(n); });
    if (!a.length) return null;
    return a.reduce(function (s, n) { return s + n; }, 0) / a.length;
  }
  function round1(n) { return Math.round(n * 10) / 10; }
  function round2(n) { return Math.round(n * 100) / 100; }
  function daysSince(iso) {
    if (!iso) return null;
    var d = Date.parse(iso);
    if (isNaN(d)) return null;
    return Math.max(0, Math.floor((Date.now() - d) / 86400000));
  }
  function likesComments(m) {
    var l = typeof m.like_count === "number" ? m.like_count : null;
    var c = typeof m.comments_count === "number" ? m.comments_count : null;
    if (l === null && c === null) return null;
    return (l || 0) + (c || 0);
  }
  function isReel(m) {
    var t = String(m.media_type || "").toLowerCase();
    return t.indexOf("reel") !== -1 || t.indexOf("video") !== -1;
  }
  function formatOf(m) {
    var t = String(m.media_type || "").toLowerCase();
    if (t.indexOf("reel") !== -1 || t.indexOf("video") !== -1) return "reel";
    if (t.indexOf("carousel") !== -1 || t.indexOf("album") !== -1) return "carousel";
    return "image";
  }
  function extractHashtags(caption) {
    var out = [];
    var seen = {};
    var re = /#([\p{L}\p{N}_]+)/gu;
    var m;
    while ((m = re.exec(String(caption || ""))) !== null) {
      var tag = m[1].toLowerCase();
      if (!seen[tag]) { seen[tag] = true; out.push(tag); }
    }
    return out;
  }
  /* A4 §4.3: audio name only when the caption names it — a line
     starting with "Song:" / "Audio:" or the 🎵 mark. Hashtags are
     stripped, trailing dash/punctuation trimmed, max 80 chars.
     No name in any caption => no song suggestion at all. */
  function extractAudioName(caption) {
    var lines = String(caption || "").split(/\r?\n/);
    for (var i = 0; i < lines.length; i++) {
      var line = lines[i].trim();
      var m = line.match(/^(?:song|audio)\s*:\s*(.+)$/i) || line.match(/^🎵\s*(.+)$/);
      if (!m) continue;
      var name = m[1].replace(/#[\p{L}\p{N}_]+/gu, "").replace(/[\s\-–—:;,.]+$/g, "").trim();
      if (name) return name.slice(0, 80);
    }
    return null;
  }

  /* Link rule (v32): only https + instagram.com /reel/ or /p/,
     facebook.com, fb.watch. Anything else is rejected and the
     suggestion is dropped entirely — never shown without a link. */
  function isAllowedLink(url) {
    try {
      var u = new URL(String(url || ""));
      if (u.protocol !== "https:") return false;
      var host = u.hostname.toLowerCase();
      if (host === "instagram.com" || host === "www.instagram.com") {
        return u.pathname.indexOf("/reel/") === 0 || u.pathname.indexOf("/p/") === 0;
      }
      if (host === "facebook.com" || host === "www.facebook.com") return true;
      if (host === "fb.watch") return true;
      return false;
    } catch (e) { return false; }
  }

  /* ---- state ---- */
  var state = {
    mounted: false,
    root: null,
    filter: "all",
    ownMedia: [],
    /* No watched account: watchMedia/watchProfile are never filled
       (no watched-account fetch any more), so the reference
       list stays empty and shows its honest empty state. */
    watchMedia: [],
    watchProfile: null,
    ownProfile: null,
    followers: null,
    bestFormat: null,
    accountMedianEr: null,
    avgLikesComments: null,
    ownTopTags: [],
    references: [],
    songs: [],
    niches: [],
    selectedRefId: null,
    loadedAt: null,
    /* B1-NYA: snapshot history + user-added watchlist (no defaults). */
    snapshots: { status: "loading", rows: [] },
    watchlist: [],
    watchData: []
  };

  function el(id) { return document.getElementById(id); }

  function elIn(root, id) {
    return root ? root.querySelector("#" + id) : null;
  }

  function showEmpty(id, show) {
    var n = el(id);
    if (n) n.hidden = !show;
  }

  /* ER per post (A4 §0): interactions / reach, else interactions /
     followers. Reach is not in /api/media, so the denominator here
     is followers, labelled as such by the caller. Interactions here
     are likes + comments only (shares/saves are not returned by
     /api/media) — never presented as the full 4-part total. */
  function postEr(m) {
    var lc = likesComments(m);
    if (lc === null || !state.followers || state.followers <= 0) return null;
    return (lc / state.followers) * 100;
  }

  function computeOwnSignals() {
    var media = state.ownMedia;
    state.avgLikesComments = mean(media.map(likesComments));
    var byFormat = {};
    media.forEach(function (m) {
      var er = postEr(m);
      if (er === null) return;
      var f = formatOf(m);
      (byFormat[f] = byFormat[f] || []).push(er);
    });
    var best = null;
    var bestMed = null;
    var bestCount = -1;
    Object.keys(byFormat).forEach(function (f) {
      var med = median(byFormat[f]);
      if (med === null) return;
      if (bestMed === null || med > bestMed || (med === bestMed && byFormat[f].length > bestCount)) {
        best = f; bestMed = med; bestCount = byFormat[f].length;
      }
    });
    state.bestFormat = best;
    state.accountMedianEr = median(media.map(postEr));
    /* Own top hashtags (by post count, then median ER). */
    var tagStats = {};
    media.forEach(function (m) {
      extractHashtags(m.caption).forEach(function (tag) {
        (tagStats[tag] = tagStats[tag] || { count: 0, ers: [] }).count += 1;
        var er = postEr(m);
        if (er !== null) tagStats[tag].ers.push(er);
      });
    });
    state.ownTopTags = Object.keys(tagStats).map(function (tag) {
      return { tag: tag, count: tagStats[tag].count, medianEr: median(tagStats[tag].ers) };
    }).sort(function (a, b) {
      return (b.medianEr || -1) - (a.medianEr || -1) || b.count - a.count;
    }).slice(0, 5);
  }

  /* match_score (A4 §4.1, without the watched-account term):
     shared hashtag +40 / best format reel +30, likes+comments
     above own average +20, posted within 30 days +10, cap 100.
     Profile fit only — never a promise of going viral. */
  function matchScore(ref) {
    var score = 0;
    var reasons = [];
    var refTags = extractHashtags(ref.caption);
    var ownTags = {};
    state.ownTopTags.forEach(function (t) { ownTags[t.tag] = true; });
    var shared = refTags.some(function (tag) { return ownTags[tag]; });
    if (shared) { score += 40; reasons.push("sharedTag"); }
    if (isReel(ref) && state.bestFormat === "reel") { score += 30; reasons.push("sameFormat"); }
    var lc = likesComments(ref);
    if (lc !== null && state.avgLikesComments !== null && lc > state.avgLikesComments) {
      score += 20; reasons.push("higherEngagement");
    }
    if (daysSince(ref.timestamp) !== null && daysSince(ref.timestamp) <= 30) {
      score += 10; reasons.push("recent");
    }
    return { score: Math.min(100, score), reasons: reasons };
  }

  function computeReferences() {
    var ownTagSet = {};
    state.ownTopTags.forEach(function (t) { ownTagSet[t.tag] = true; });
    var refs = [];
    state.watchMedia.forEach(function (m) {
      if (!isReel(m)) return; /* list is reels only (A4 §4.1) */
      if (!isAllowedLink(m.permalink)) return; /* invalid link => row hidden */
      var ms = matchScore(m);
      var shared = extractHashtags(m.caption).some(function (tag) { return ownTagSet[tag]; });
      refs.push({
        id: m.id, media: m, score: ms.score, reasons: ms.reasons,
        sharedTag: shared, likesComments: likesComments(m)
      });
    });
    refs.sort(function (a, b) {
      return b.score - a.score || (b.likesComments || -1) - (a.likesComments || -1);
    });
    state.references = refs.slice(0, REF_MAX);
  }

  /* Song signalScore (A4 §4.3): 0.5xER + 0.3xSample + 0.2xRecency,
     each factor 0-100, score to 1 decimal. Confidence: <3 posts low,
     <5 medium, else high. Single-post audio never ranks above
     multi-post audio. Top 5. A song is only shown with the real
     reel permalink it was heard in ("Audio in this reel"). */
  function computeSongs() {
    var groups = {};
    state.ownMedia.forEach(function (m) {
      if (!isReel(m)) return;
      var name = extractAudioName(m.caption);
      if (!name) return;
      var key = name.toLowerCase();
      var g = groups[key] || (groups[key] = { name: name, posts: [], ers: [] });
      g.posts.push(m);
      var er = postEr(m);
      if (er !== null) g.ers.push(er);
    });
    var list = Object.keys(groups).map(function (key) {
      var g = groups[key];
      var medEr = median(g.ers);
      return { name: g.name, posts: g.posts, medianEr: medEr };
    }).filter(function (g) { return g.posts.length > 0; });
    if (!list.length) { state.songs = []; return; }
    var maxMedEr = Math.max.apply(null, list.map(function (g) { return g.medianEr === null ? 0 : g.medianEr; })) || 0;
    list.forEach(function (g) {
      var erFactor = maxMedEr > 0 && g.medianEr !== null ? (g.medianEr / maxMedEr) * 100 : 0;
      var sampleFactor = Math.min(g.posts.length / 5, 1) * 100;
      var latest = g.posts.slice().sort(function (a, b) { return Date.parse(b.timestamp) - Date.parse(a.timestamp); })[0];
      var d = daysSince(latest.timestamp);
      var recencyFactor = d === null ? 0 : Math.max(0, Math.min(100, 100 - (d / 30) * 100));
      g.signalScore = round1(0.5 * erFactor + 0.3 * sampleFactor + 0.2 * recencyFactor);
      g.confidence = g.posts.length < 3 ? "low" : (g.posts.length < 5 ? "medium" : "high");
      /* Link = the permalink of the best-performing reel in the group. */
      var best = g.posts.slice().sort(function (a, b) { return (likesComments(b) || -1) - (likesComments(a) || -1); })[0];
      g.link = best && isAllowedLink(best.permalink) ? best.permalink : null;
      g.linkPost = best || null;
      /* Top 3 hashtags appearing with this audio. */
      var tagCount = {};
      g.posts.forEach(function (m) {
        extractHashtags(m.caption).forEach(function (tag) {
          tagCount[tag] = (tagCount[tag] || 0) + 1;
        });
      });
      g.topTags = Object.keys(tagCount).sort(function (a, b) { return tagCount[b] - tagCount[a]; }).slice(0, 3);
    });
    /* Drop any group whose reel link is not a verified real link. */
    list = list.filter(function (g) { return !!g.link; });
    list.sort(function (a, b) {
      var aMulti = a.posts.length > 1 ? 1 : 0;
      var bMulti = b.posts.length > 1 ? 1 : 0;
      return bMulti - aMulti || b.signalScore - a.signalScore;
    });
    state.songs = list.slice(0, SONG_MAX);
  }

  /* Niche clusters (A4 §2.6): format groups; a hashtag/caption
     word in >=3 posts is its own niche; otherwise the format group
     is the niche. Median ER, vs account median, top 6.
     Trend signal is only "weak" or "none" — never "strong";
     weak only when the tag's hashtag search was logged in the
     last 7 days, and there is no such log, so it is "none". */
  function computeNiches() {
    var media = state.ownMedia;
    var clusters = {};
    function addCluster(key, label, m) {
      var c = clusters[key] || (clusters[key] = { label: label, posts: [], ers: [] });
      c.posts.push(m);
      var er = postEr(m);
      if (er !== null) c.ers.push(er);
    }
    var themeCount = {};
    media.forEach(function (m) {
      extractHashtags(m.caption).forEach(function (tag) {
        themeCount["#" + tag] = (themeCount["#" + tag] || 0) + 1;
      });
    });
    media.forEach(function (m) {
      var f = formatOf(m);
      var themes = extractHashtags(m.caption).filter(function (tag) { return themeCount["#" + tag] >= NICHE_MIN_POSTS; });
      if (themes.length) {
        themes.forEach(function (tag) { addCluster(f + " · #" + tag, f + " · #" + tag, m); });
      } else {
        addCluster(f, f, m);
      }
    });
    var list = Object.keys(clusters).map(function (key) {
      var c = clusters[key];
      return {
        label: c.label, count: c.posts.length,
        medianEr: median(c.ers),
        vsAccount: (median(c.ers) !== null && state.accountMedianEr !== null)
          ? round2(median(c.ers) - state.accountMedianEr) : null,
        trend: "none" /* no hashtag-search log exists, so never "weak" here */
      };
    }).sort(function (a, b) { return (b.medianEr || -1) - (a.medianEr || -1) || b.count - a.count; })
      .slice(0, NICHE_MAX);
    state.niches = list.filter(function (c) { return c.count >= NICHE_MIN_POSTS; });
  }

  /* ---- DOM builders (textContent / createElement only) ---- */
  function makeLink(href, label) {
    var a = document.createElement("a");
    a.href = href;
    a.target = "_blank";
    a.rel = "noopener";
    a.className = "tr-link";
    a.textContent = label;
    return a;
  }

  function makeScoreBlock(score, labelKey) {
    var wrap = document.createElement("div");
    wrap.className = "tr-score";
    var num = document.createElement("span");
    num.textContent = String(score);
    wrap.appendChild(num);
    var lab = document.createElement("small");
    lab.textContent = tTrends(labelKey || "trends.scoreLabel");
    wrap.appendChild(lab);
    var bar = document.createElement("div");
    bar.className = "tr-score-bar";
    var fill = document.createElement("div");
    fill.className = "tr-score-fill";
    fill.style.width = Math.max(0, Math.min(100, score)) + "%";
    bar.appendChild(fill);
    wrap.appendChild(bar);
    return wrap;
  }

  function card(titleText) {
    var c = document.createElement("article");
    c.className = "tr-card";
    var head = document.createElement("div");
    head.className = "tr-card-head";
    var h = document.createElement("h4");
    h.className = "tr-card-title";
    h.textContent = titleText;
    head.appendChild(h);
    c.appendChild(head);
    return { card: c, head: head };
  }

  function metaLine(text) {
    var p = document.createElement("p");
    p.className = "tr-meta";
    p.textContent = text;
    return p;
  }

  function renderNext() {
    var list = el("trNextList");
    if (!list) return;
    list.textContent = "";
    var reels = state.ownMedia.filter(isReel).filter(function (m) { return isAllowedLink(m.permalink); });
    showEmpty("trNextEmpty", reels.length === 0);
    if (!reels.length) return;
    var best = reels.slice().sort(function (a, b) { return (likesComments(b) || -1) - (likesComments(a) || -1); })[0];
    var parts = card(tTrends("trends.next.makeNext") + ": " + (best.caption ? best.caption.slice(0, 80) : tTrends("trends.next.bestVideo")));
    var why = document.createElement("p");
    why.className = "tr-meta";
    why.textContent = tTrends("trends.next.whyLabel") + ": " + tTrends("trends.next.whyBest");
    if (state.bestFormat === "reel") {
      why.textContent += " " + tTrends("trends.next.whyFormat");
    }
    parts.card.appendChild(why);
    parts.card.appendChild(metaLine(tTrends("trends.next.typeLabel") + ": " + (state.bestFormat || "—")));
    var topSong = state.songs.length ? state.songs[0] : null;
    if (topSong) {
      parts.card.appendChild(metaLine(tTrends("trends.next.songLabel") + ": " + topSong.name));
    } else {
      parts.card.appendChild(metaLine(tTrends("trends.next.noSong")));
    }
    parts.card.appendChild(makeLink(best.permalink, tTrends("trends.viewReel")));
    list.appendChild(parts.card);
  }

  function renderReferences() {
    var list = el("trRefList");
    if (!list) return;
    list.textContent = "";
    var shown = state.references.filter(function (r) {
      if (state.filter === "hashtag") return r.sharedTag;
      return true;
    });
    showEmpty("trRefEmpty", shown.length === 0);
    shown.forEach(function (r) {
      var m = r.media;
      var title = m.caption ? m.caption.slice(0, 100) : "—";
      var parts = card(title);
      parts.head.appendChild(makeScoreBlock(r.score, "trends.scoreLabel"));
      var lc = likesComments(m);
      parts.card.appendChild(metaLine(tTrends("trends.ref.likesComments", {
        likes: fmtNum(typeof m.like_count === "number" ? m.like_count : null),
        comments: fmtNum(typeof m.comments_count === "number" ? m.comments_count : null)
      })));
      var reasonsTitle = document.createElement("p");
      reasonsTitle.className = "tr-meta";
      reasonsTitle.textContent = tTrends("trends.reasonsLabel") + ":";
      parts.card.appendChild(reasonsTitle);
      var ul = document.createElement("ul");
      ul.className = "tr-reasons";
      r.reasons.forEach(function (key) {
        var li = document.createElement("li");
        li.textContent = tTrends("trends.reason." + key);
        ul.appendChild(li);
      });
      parts.card.appendChild(ul);
      parts.card.appendChild(makeLink(m.permalink, tTrends("trends.viewReel")));
      var btn = document.createElement("button");
      btn.type = "button";
      btn.className = "btn btn-ghost";
      btn.textContent = tTrends("trends.ref.recreateBtn");
      btn.addEventListener("click", function () {
        state.selectedRefId = r.id;
        renderRecreate();
        var target = el("trRecreate");
        if (target && target.scrollIntoView) target.scrollIntoView({ behavior: "smooth", block: "nearest" });
      });
      parts.card.appendChild(btn);
      list.appendChild(parts.card);
    });
  }

  function renderSongs() {
    var list = el("trSongList");
    if (!list) return;
    list.textContent = "";
    var ownReels = state.ownMedia.filter(isReel);
    var anyNamed = ownReels.some(function (m) { return !!extractAudioName(m.caption); });
    showEmpty("trSongNoAudio", ownReels.length > 0 && !anyNamed);
    showEmpty("trSongEmpty", state.songs.length === 0 && anyNamed);
    if (!ownReels.length) showEmpty("trSongEmpty", true);
    state.songs.forEach(function (g) {
      var parts = card(g.name);
      parts.head.appendChild(makeScoreBlock(g.signalScore, "trends.songs.signalScore"));
      parts.card.appendChild(metaLine(
        tTrends("trends.songs.posts", { n: g.posts.length }) + " · " +
        tTrends("trends.songs.confidence") + ": " + tTrends("trends.songs.confidence" + g.confidence.charAt(0).toUpperCase() + g.confidence.slice(1))
      ));
      if (g.topTags.length) {
        parts.card.appendChild(metaLine(tTrends("trends.songs.topTags") + ": " + g.topTags.map(function (t) { return "#" + t; }).join(", ")));
      }
      /* The song link is the real reel it was heard in — never a
         search link or a fabricated URL. */
      parts.card.appendChild(makeLink(g.link, tTrends("trends.songs.audioInReel")));
      list.appendChild(parts.card);
    });
  }

  function renderRecreate() {
    var box = el("trRecreate");
    if (!box) return;
    box.textContent = "";
    var empty = el("trRecreateEmpty");
    var ref = state.references.find(function (r) { return r.id === state.selectedRefId; });
    if (!ref) {
      if (empty) empty.hidden = false;
      return;
    }
    if (empty) empty.hidden = true;
    if (!isAllowedLink(ref.media.permalink)) {
      var gone = document.createElement("p");
      gone.className = "muted small";
      gone.textContent = tTrends("trends.recreate.refGone");
      box.appendChild(gone);
      return;
    }
    var parts = card(ref.media.caption ? ref.media.caption.slice(0, 100) : "—");
    parts.card.appendChild(metaLine(tTrends("trends.recreate.hook") + ": " + tTrends("trends.recreate.hookText")));
    parts.card.appendChild(metaLine(tTrends("trends.recreate.format") + ": " + tTrends("trends.recreate.formatValue")));
    parts.card.appendChild(metaLine(tTrends("trends.recreate.length") + ": " + tTrends("trends.recreate.lengthValue")));
    var draftText = tTrends("trends.recreate.captionDraftText");
    if (state.ownTopTags.length) {
      draftText += " " + state.ownTopTags.slice(0, 5).map(function (t) { return "#" + t.tag; }).join(" ");
    }
    parts.card.appendChild(metaLine(tTrends("trends.recreate.captionDraft") + ": " + draftText));
    var stepsTitle = document.createElement("p");
    stepsTitle.className = "tr-meta";
    stepsTitle.textContent = tTrends("trends.recreate.stepsTitle") + ":";
    parts.card.appendChild(stepsTitle);
    var ol = document.createElement("ol");
    ol.className = "tr-steps";
    for (var i = 1; i <= 5; i++) {
      var li = document.createElement("li");
      li.textContent = tTrends("trends.recreate.step" + i);
      ol.appendChild(li);
    }
    parts.card.appendChild(ol);
    parts.card.appendChild(metaLine(tTrends("trends.recreate.noCopyNote")));
    parts.card.appendChild(makeLink(ref.media.permalink, tTrends("trends.viewReel")));
    box.appendChild(parts.card);
  }

  function renderNiches() {
    var list = el("trNicheList");
    if (!list) return;
    list.textContent = "";
    showEmpty("trNicheEmpty", state.niches.length === 0);
    state.niches.forEach(function (n) {
      var parts = card(n.label);
      parts.card.appendChild(metaLine(
        tTrends("trends.niche.posts", { n: n.count }) + " · " +
        tTrends("trends.niche.medianEr") + ": " + (n.medianEr === null ? "—" : round2(n.medianEr) + "%") +
        (n.vsAccount === null ? "" : " (" + tTrends("trends.niche.vsAccount") + ": " + (n.vsAccount >= 0 ? "+" : "") + n.vsAccount + ")")
      ));
      parts.card.appendChild(metaLine(tTrends("trends.niche.trendSignal") + ": " + tTrends("trends.niche.trendNone")));
      list.appendChild(parts.card);
    });
  }

  /* MISSING-8 #45 content gap -- Content Gap Finder (A1 §2B, A1 §3(2)).
     Reuses computeNiches()/state.niches only -- no new clusterer, no
     other account's data (there is no view-only data any more).
     A niche is a gap when it performs above the account median
     (vsAccount > 0) but has only a few posts: count <= GAP_MAX_POSTS
     (4 -- at most one post above the NICHE_MIN_POSTS minimum of 3).
     Count 0 cannot occur here: computeNiches() only keeps clusters
     with count >= NICHE_MIN_POSTS, so a theme with no posts never
     becomes a niche and no 0-post row is invented. Top 3 gaps by
     median ER (state.niches is already sorted that way). Every
     suggestion carries the Hypothesis label -- it is a test, never
     a certainty. */
  var GAP_MAX_POSTS = 4;
  var GAP_MAX_SHOWN = 3;

  function renderGap() {
    var list = el("trGapList");
    if (!list) return;
    list.textContent = "";
    var niches = state.niches || [];
    showEmpty("trGapEmpty", niches.length === 0);
    if (!niches.length) { showEmpty("trGapNone", false); return; }
    var gaps = niches.filter(function (n) {
      return n.medianEr !== null && n.vsAccount !== null && n.vsAccount > 0 && n.count <= GAP_MAX_POSTS;
    }).slice(0, GAP_MAX_SHOWN);
    showEmpty("trGapNone", gaps.length === 0);
    gaps.forEach(function (n) {
      var parts = card(n.label);
      parts.card.classList.add("tr-gap-card");
      parts.card.appendChild(metaLine(
        tTrends("trends.niche.posts", { n: n.count }) + " \u00b7 " +
        tTrends("trends.niche.medianEr") + ": " + (n.medianEr === null ? "\u2014" : round2(n.medianEr) + "%") +
        (n.vsAccount === null ? "" : " (" + tTrends("trends.niche.vsAccount") + ": " + (n.vsAccount >= 0 ? "+" : "") + n.vsAccount + ")")
      ));
      parts.card.appendChild(metaLine(tTrends("trends.gap.suggestion")));
      var hyp = document.createElement("p");
      hyp.className = "tr-gap-hyp";
      hyp.textContent = tTrends("trends.gap.hypothesis");
      parts.card.appendChild(hyp);
      list.appendChild(parts.card);
    });
  }

  /* Growth plan (#36) + forecast (#57) from the snapshot series.
     GET /api/snapshots is live (B1-NYA). Rates are the p25 / median /
     p75 of daily follower changes over >= 7 days of history — a range,
     never a single guaranteed number; a median <= 0 means no plan. */
  function snapRows90(res) {
    if (!res || !res.res || res.res.status === 404 || !res.res.ok) return { status: "not_available", rows: [] };
    var list = (res.data && Array.isArray(res.data.data)) ? res.data.data : null;
    if (list === null) return { status: "not_available", rows: [] };
    var rows = [];
    list.forEach(function (r) {
      if (!r) return;
      var m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(r.snapshot_date || r.date || "");
      var f = (typeof r.followers === "number") ? r.followers : null;
      if (!m || f === null) return;
      rows.push({ date: r.snapshot_date || r.date, ord: Math.round(Date.UTC(+m[1], +m[2] - 1, +m[3]) / 86400000), followers: f });
    });
    rows.sort(function (a, b) { return a.ord - b.ord; });
    if (!rows.length) return { status: "not_synced", rows: [] };
    return { status: "ready", rows: rows };
  }
  function dailyRates(rows) {
    var out = [];
    for (var i = 1; i < rows.length; i++) {
      var days = rows[i].ord - rows[i - 1].ord;
      if (days > 0) out.push((rows[i].followers - rows[i - 1].followers) / days);
    }
    return out.sort(function (a, b) { return a - b; });
  }
  function percentile(sorted, p) {
    if (!sorted.length) return null;
    var idx = Math.min(sorted.length - 1, Math.max(0, Math.floor(p * sorted.length)));
    return sorted[idx];
  }
  function growthRates() {
    var s = state.snapshots || { status: "loading", rows: [] };
    if (s.status !== "ready") return { status: s.status, rates: null, now: null };
    var rows = s.rows;
    var span = rows.length >= 2 ? rows[rows.length - 1].ord - rows[0].ord : 0;
    if (rows.length < 2 || span < 7) return { status: "not_synced", rates: null, now: null };
    var rates = dailyRates(rows);
    if (!rates.length) return { status: "not_synced", rates: null, now: null };
    return {
      status: "ready",
      rates: { slow: percentile(rates, 0.25), med: median(rates), fast: percentile(rates, 0.75) },
      now: rows[rows.length - 1].followers,
      lastOrd: rows[rows.length - 1].ord
    };
  }
  function fmtDay(ord) {
    try {
      return new Date(ord * 86400000).toLocaleDateString(lang === "bn" ? "bn-IN" : "en-IN", { day: "numeric", month: "short", timeZone: "UTC" });
    } catch (e) { return "—"; }
  }
  function renderGrowth() {
    var st = el("trGrowthState");
    var btn = el("trGrowthBtn");
    var input = el("trGrowthTarget");
    var res = el("trGrowthPlanResult");
    var g = growthRates();
    if (g.status !== "ready") {
      if (st) setTxt(st, tTrends(g.status === "not_available" ? "trends.growth.notYet" : "trends.growth.needDays"));
      if (btn) btn.disabled = true;
      if (input) input.disabled = true;
      if (res) res.hidden = true;
      return;
    }
    if (btn) btn.disabled = false;
    if (input) {
      input.disabled = false;
      if (!input.value) input.value = String(Math.round(g.now * 1.1));
    }
    if (g.rates.med <= 0) {
      if (st) setTxt(st, tTrends("trends.growth.noGrowth"));
      if (res) res.hidden = true;
      return;
    }
    /* Forecast: followers in 30 days at the slow / fast daily rate. */
    var f30slow = Math.round(g.now + g.rates.slow * 30);
    var f30fast = Math.round(g.now + g.rates.fast * 30);
    if (st) setTxt(st, tTrends("trends.growth.forecast30", { slow: fmtNum(f30slow), fast: fmtNum(f30fast) }));
  }
  function runGrowthPlan() {
    var input = el("trGrowthTarget");
    var res = el("trGrowthPlanResult");
    var g = growthRates();
    if (!res || g.status !== "ready") return;
    var target = input ? parseInt(input.value, 10) : NaN;
    if (!isFinite(target) || target <= g.now) {
      res.hidden = false;
      setTxt(res, tTrends("trends.growth.invalidTarget"));
      return;
    }
    var need = target - g.now;
    var days = [];
    [g.rates.slow, g.rates.med, g.rates.fast].forEach(function (r) {
      if (typeof r === "number" && r > 0) days.push(Math.ceil(need / r));
    });
    if (!days.length) {
      res.hidden = false;
      setTxt(res, tTrends("trends.growth.noGrowth"));
      return;
    }
    days.sort(function (a, b) { return a - b; });
    var dMin = days[0], dMax = days[days.length - 1];
    var dateTxt = dMin === dMax ? fmtDay(g.lastOrd + dMin) : fmtDay(g.lastOrd + dMin) + " – " + fmtDay(g.lastOrd + dMax);
    res.hidden = false;
    setTxt(res, tTrends("trends.growth.planDays", { min: fmtNum(dMin), max: fmtNum(dMax), target: fmtNum(target) }) +
      " · " + tTrends("trends.growth.planDate", { date: dateTxt }));
  }

  /* Language advisor (#58): follower_demographics is a
     pass-through metric whose acceptance is unverified (A1/A3 "V").
     City -> language is a small estimate table, labelled as such. */
  var CITY_LANGUAGE = {
    "kolkata": "Bengali", "dhaka": "Bengali", "delhi": "Hindi",
    "mumbai": "Hindi", "chennai": "Tamil", "bengaluru": "Kannada",
    "hyderabad": "Telugu", "pune": "Marathi", "jaipur": "Hindi",
    "london": "English", "new york": "English", "los angeles": "English"
  };

  function renderLanguage(demo) {
    var body = el("trLangBody");
    var notYet = el("trLangNotYet");
    var list = el("trLangList");
    if (!body || !list) return;
    var cities = null;
    try {
      var arr = demo && demo.insights;
      if (Array.isArray(arr)) {
        var item = arr.find(function (x) { return x && x.name === "follower_demographics"; });
        if (item && item.values && item.values[0] && item.values[0].value) {
          var v = item.values[0].value;
          cities = v.city || v.cities || null;
        }
      }
    } catch (e) { cities = null; }
    if (!cities || typeof cities !== "object" || !Object.keys(cities).length) {
      body.hidden = true;
      if (notYet) notYet.hidden = false;
      return;
    }
    body.hidden = false;
    if (notYet) notYet.hidden = true;
    list.textContent = "";
    Object.keys(cities).slice(0, 5).forEach(function (city) {
      var p = document.createElement("p");
      p.className = "tr-meta";
      var langGuess = CITY_LANGUAGE[String(city).toLowerCase()] || "—";
      p.textContent = city + " — " + fmtNum(cities[city]) + " · " + langGuess;
      list.appendChild(p);
    });
  }

  /* B2-NEW — caption hook check + Reels share of engagement.
     Sources: state.ownMedia (GET /api/media, 25 most recent) +
     state.followers. Engagement here is likes + comments per post
     (postEr) — no per-post reach is used. Correlation only. */
  function b2nHookType(caption) {
    var first = String(caption || "").split("\n")[0].trim();
    if (!first) return "plain";
    if (first.indexOf("?") !== -1) return "question";
    if (/[0-9]/.test(first)) return "number";
    return "plain";
  }
  function b2nTrMeta(text) {
    var p = document.createElement("p");
    p.className = "tr-meta";
    p.textContent = text;
    return p;
  }
  function renderHook() {
    var list = el("trHookList");
    var empty = el("trHookEmpty");
    var stateEl = el("trHookState");
    if (!list) return;
    list.textContent = "";
    var media = state.ownMedia || [];
    if (!media.length) {
      if (empty) empty.hidden = false;
      if (stateEl) stateEl.hidden = true;
      return;
    }
    if (empty) empty.hidden = true;
    var groups = {
      question: { label: tTrends("trends.b2n.hookQuestion"), vals: [] },
      number: { label: tTrends("trends.b2n.hookNumber"), vals: [] },
      plain: { label: tTrends("trends.b2n.hookPlain"), vals: [] }
    };
    media.forEach(function (m) {
      var eng = likesComments(m);
      if (eng === null) return;
      groups[b2nHookType(m.caption)].vals.push(eng);
    });
    var shown = 0;
    ["question", "number", "plain"].forEach(function (k) {
      var g = groups[k];
      var line;
      if (g.vals.length < 2) {
        line = g.label + " \u2014 " + tTrends("trends.b2n.notEnough");
      } else {
        line = g.label + " \u2014 " + fmtNum(Math.round(median(g.vals))) +
          " \u00b7 " + fmtNum(g.vals.length) + " posts";
        shown++;
      }
      list.appendChild(b2nTrMeta(line));
    });
    if (stateEl) {
      if (!shown) {
        setTxt(stateEl, tTrends("trends.b2n.notEnough"));
        stateEl.hidden = false;
      } else stateEl.hidden = true;
    }
  }
  function b2nIstMonthKey(ts) {
    var d = new Date(new Date(ts).getTime() + 5.5 * 3600000);
    if (isNaN(d.getTime())) return null;
    return d.getUTCFullYear() + "-" + String(d.getUTCMonth() + 1).padStart(2, "0");
  }
  function renderReelsShare() {
    var list = el("trShareList");
    var empty = el("trShareEmpty");
    var stateEl = el("trShareState");
    if (!list) return;
    list.textContent = "";
    var media = state.ownMedia || [];
    if (!media.length) {
      if (empty) empty.hidden = false;
      if (stateEl) stateEl.hidden = true;
      return;
    }
    if (empty) empty.hidden = true;
    var now = Date.now();
    var thisKey = b2nIstMonthKey(now);
    var firstThis = new Date(Date.UTC(
      new Date(now + 5.5 * 3600000).getUTCFullYear(),
      new Date(now + 5.5 * 3600000).getUTCMonth(), 1) - 5.5 * 3600000 - 86400000);
    var lastKey = b2nIstMonthKey(firstThis.getTime());
    function shareFor(key) {
      var tot = 0, reels = 0, n = 0;
      media.forEach(function (m) {
        if (b2nIstMonthKey(m.timestamp) !== key) return;
        var eng = likesComments(m);
        if (eng === null) return;
        tot += eng;
        if (formatOf(m) === "reel") reels += eng;
        n++;
      });
      if (n < 1 || tot <= 0) return null;
      return { pct: Math.round(reels / tot * 1000) / 10, n: n, reels: reels, tot: tot };
    }
    var cur = shareFor(thisKey), prev = shareFor(lastKey);
    var rows = [
      { label: tTrends("trends.b2n.shareThisMonth"), s: cur },
      { label: tTrends("trends.b2n.shareLastMonth"), s: prev }
    ];
    rows.forEach(function (r) {
      var line;
      if (!r.s) {
        line = r.label + " \u2014 " + tTrends("trends.b2n.notEnough");
      } else {
        line = r.label + " \u2014 " + tTrends("trends.b2n.shareReels") + " " +
          r.s.pct.toFixed(1) + "% (" + fmtNum(r.s.reels) + " / " + fmtNum(r.s.tot) +
          " \u00b7 " + fmtNum(r.s.n) + " posts)";
      }
      list.appendChild(b2nTrMeta(line));
    });
    if (stateEl) {
      if (!cur && !prev) {
        setTxt(stateEl, tTrends("trends.b2n.notEnough"));
        stateEl.hidden = false;
      } else stateEl.hidden = true;
    }
  }

  function renderAll(demo) {
    computeOwnSignals();
    computeReferences();
    computeSongs();
    computeNiches();
    renderNext();
    renderReferences();
    renderSongs();
    renderRecreate();
    renderNiches();
    renderGap();
    renderHook();
    renderReelsShare();
    renderGrowth();
    renderComparison();
    renderLanguage(demo);
    var upd = el("trUpdated");
    if (upd && state.loadedAt) {
      try {
        setTxt(upd, tTrends("trends.updated", { date: state.loadedAt.toLocaleString(lang === "bn" ? "bn-IN" : "en-IN") }));
      } catch (e) { setTxt(upd, "—"); }
    }
    var loading = el("trLoading");
    if (loading) loading.hidden = true;
  }

  /* Public render entry point (re-renders from cached state). */
  function renderTrends() {
    renderNext();
    renderReferences();
    renderSongs();
    renderRecreate();
    renderNiches();
    renderGap();
    renderHook();
    renderReelsShare();
    renderGrowth();
    renderComparison();
  }

  async function refreshTrends() {
    var loading = el("trLoading");
    if (loading) loading.hidden = false;
    var notConn = el("trNotConnected");
    var demo = null;
    try {
      var prof = await fetchJsonShared("/api/profile");
      if (prof.res && prof.res.ok) {
        state.ownProfile = prof.data.profile || prof.data || null;
        state.followers = (state.ownProfile && typeof state.ownProfile.followers_count === "number")
          ? state.ownProfile.followers_count : null;
        if (notConn) notConn.hidden = true;
      } else {
        state.ownProfile = null;
        state.followers = null;
        if (notConn) notConn.hidden = false;
      }
    } catch (e) {
      state.ownProfile = null;
      state.followers = null;
      if (notConn) notConn.hidden = false;
    }
    try {
      var med = await fetchJsonShared("/api/media?limit=" + OWN_MEDIA_LIMIT);
      state.ownMedia = (med.res && med.res.ok && Array.isArray(med.data.media)) ? med.data.media : [];
    } catch (e) { state.ownMedia = []; }
    /* Demographics: best-effort only; failure => "Not yet available",
       never a guessed split. */
    try {
      var ins = await fetchJsonShared("/api/insights?metric=follower_demographics&period=day");
      if (ins.res && ins.res.ok) demo = ins.data || null;
    } catch (e) { demo = null; }
    /* B1-NYA: snapshot history is live (GET /api/snapshots) — the
       growth plan + forecast read it. 0 rows -> "Not yet synced";
       404 / failure -> "Not yet available". No rate is ever guessed. */
    try {
      var snap = await fetchJsonShared("/api/snapshots?days=90&limit=90");
      state.snapshots = snapRows90(snap);
    } catch (e) { state.snapshots = { status: "not_available", rows: [] }; }
    /* B1-NYA: user-added watchlist (#8/#49) — only usernames the user
       typed are fetched, each via GET /api/public-account?username=. */
    state.watchlist = loadWatchlist();
    await loadWatchData();
    state.loadedAt = new Date();
    renderAll(demo);
  }

  /* ---- Muse on-request reply (A4 §3.2/§3.3 validation) ---- */
  function validDraft(text) {
    if (!text || text.length < 1 || text.length > 500) return false;
    if (/https?:\/\/|www\./i.test(text)) return false;
    if (/follow\s+(me|us|back)|like\s+(this|my|our)|ফলো\s*কর|লাইক\s*(কর|দি)/i.test(text)) return false;
    return true;
  }

  function wireGrowth() {
    var btn = el("trGrowthBtn");
    if (!btn || btn.dataset.wired) return;
    btn.dataset.wired = "1";
    btn.addEventListener("click", runGrowthPlan);
  }
  /* ---- watchlist (B1-NYA #8/#49) ----
     User-added usernames only (localStorage "nv-watchlist"). No default
     entry, never the view-only account by default, never any hardcoded account.
     Each entry is fetched with its own ?username= via
     GET /api/public-account (business_discovery, recent 12 posts). */
  var WATCH_LS_KEY = "nv-watchlist";
  var USERNAME_RE = /^[a-z0-9._]{1,30}$/;
  function loadWatchlist() {
    try {
      var v = JSON.parse(window.localStorage.getItem(WATCH_LS_KEY) || "[]");
      if (!Array.isArray(v)) return [];
      return v.filter(function (u) { return typeof u === "string" && USERNAME_RE.test(u); }).slice(0, 20);
    } catch (e) { return []; }
  }
  function saveWatchlist(list) {
    try { window.localStorage.setItem(WATCH_LS_KEY, JSON.stringify(list)); } catch (e) { /* ignore */ }
  }
  function loadWatchData() {
    var list = state.watchlist || [];
    if (!list.length) { state.watchData = []; renderComparison(); return Promise.resolve(true); }
    return Promise.all(list.map(function (u) {
      return fetchJsonShared("/api/public-account?username=" + encodeURIComponent(u))
        .then(function (r) { return { username: u, ok: !!(r.res && r.res.ok && r.data && r.data.ok), data: r.data || null }; })
        .catch(function () { return { username: u, ok: false, data: null }; });
    })).then(function (rows) { state.watchData = rows; renderComparison(); return true; });
  }
  function cadencePerWeek(media) {
    if (!Array.isArray(media) || media.length < 2) return null;
    var ts = media.map(function (m) { return m && m.timestamp ? Date.parse(m.timestamp) : NaN; })
      .filter(function (x) { return isFinite(x); }).sort(function (a, b) { return a - b; });
    if (ts.length < 2) return null;
    var spanDays = (ts[ts.length - 1] - ts[0]) / 86400000;
    if (spanDays < 7) return null;
    return Math.round(ts.length / (spanDays / 7) * 10) / 10;
  }
  function renderComparison() {
    var listEl = el("trWatchList");
    var statusEl = el("trWatchStatus");
    var ownEl = el("trWatchOwn");
    if (ownEl) {
      setTxt(ownEl, (typeof state.followers === "number")
        ? tTrends("trends.comp.you", { n: fmtNum(state.followers) }) : "");
    }
    if (!listEl) return;
    listEl.textContent = "";
    var list = state.watchlist || [];
    if (statusEl) {
      setTxt(statusEl, list.length ? "" : tTrends("trends.comp.empty"));
    }
    (state.watchData || []).forEach(function (w) {
      if (!w) return;
      var card = document.createElement("div");
      card.className = "tr-watch-card";
      var head = document.createElement("p");
      head.className = "tr-comp-who";
      head.textContent = "@" + w.username;
      card.appendChild(head);
      if (!w.ok || !w.data || !w.data.profile) {
        var na = document.createElement("p");
        na.className = "muted small";
        na.textContent = tTrends("trends.comp.unavailable", { u: w.username });
        card.appendChild(na);
      } else {
        var p = w.data.profile;
        var line = document.createElement("p");
        line.className = "muted small";
        line.textContent = tTrends("trends.comp.followers", { n: fmtNum(p.followers_count) }) + " · " +
          tTrends("trends.comp.postsShown", { n: (w.data.media || []).length });
        card.appendChild(line);
        var eng = w.data.engagement || {};
        var avg = document.createElement("p");
        avg.className = "muted small";
        avg.textContent = tTrends("trends.comp.avgLikes", { n: fmtNum(eng.average_likes_per_post) }) + " · " +
          tTrends("trends.comp.avgComments", { n: fmtNum(eng.average_comments_per_post) });
        card.appendChild(avg);
        var cad = cadencePerWeek(w.data.media || []);
        var cadEl = document.createElement("p");
        cadEl.className = "muted small";
        cadEl.textContent = cad === null
          ? tTrends("trends.comp.cadenceNone")
          : tTrends("trends.comp.cadence", { n: cad });
        card.appendChild(cadEl);
      }
      var rm = document.createElement("button");
      rm.type = "button"; rm.className = "btn btn-ghost";
      rm.textContent = tTrends("trends.comp.remove");
      rm.setAttribute("data-username", w.username);
      rm.addEventListener("click", function () {
        state.watchlist = (state.watchlist || []).filter(function (u) { return u !== w.username; });
        saveWatchlist(state.watchlist);
        loadWatchData();
      });
      card.appendChild(rm);
      listEl.appendChild(card);
    });
  }
  function wireWatchlist() {
    var btn = el("trWatchAdd");
    var input = el("trWatchInput");
    if (!btn || btn.dataset.wired) return;
    btn.dataset.wired = "1";
    btn.addEventListener("click", function () {
      var statusEl = el("trWatchStatus");
      var u = (input && input.value ? input.value : "").trim().toLowerCase();
      if (!USERNAME_RE.test(u)) {
        if (statusEl) setTxt(statusEl, tTrends("trends.comp.invalid"));
        return;
      }
      if ((state.watchlist || []).indexOf(u) !== -1) {
        if (statusEl) setTxt(statusEl, tTrends("trends.comp.exists"));
        return;
      }
      state.watchlist = (state.watchlist || []).concat([u]).slice(0, 20);
      saveWatchlist(state.watchlist);
      if (input) input.value = "";
      if (statusEl) setTxt(statusEl, "");
      loadWatchData();
    });
  }

  function wireMuseForm() {
    var form = el("trMuseForm");
    if (!form || form.dataset.wired) return;
    form.dataset.wired = "1";
    form.addEventListener("submit", function (e) {
      e.preventDefault();
      var status = el("trMuseStatus");
      var commentId = (el("trMuseCommentId").value || "").trim();
      var draft = (el("trMuseDraft").value || "").trim();
      var approved = !!(el("trMuseApprove") && el("trMuseApprove").checked);
      if (!commentId) { setTxt(status, tTrends("trends.muse.needsCommentId")); return; }
      if (!approved) { setTxt(status, tTrends("trends.muse.needsApproval")); return; }
      if (!validDraft(draft)) { setTxt(status, tTrends("trends.muse.invalidDraft")); return; }
      var btn = el("trMuseSend");
      if (btn) btn.disabled = true;
      fetchJsonShared("/api/comments/reply", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ comment_id: commentId, message: draft, approved: true })
      }).then(function (r) {
        if (r.res && r.res.ok && r.data && r.data.ok) {
          setTxt(status, tTrends("trends.muse.sent"));
          el("trMuseDraft").value = "";
          el("trMuseApprove").checked = false;
        } else {
          setTxt(status, tTrends("trends.muse.failed"));
        }
      }).catch(function () {
        setTxt(status, tTrends("trends.muse.failed"));
      }).finally(function () {
        if (btn) btn.disabled = false;
      });
    });
  }

  function wireFilters() {
    var root = state.root || document;
    var btns = root.querySelectorAll ? root.querySelectorAll("[data-tr-filter]") : [];
    btns.forEach(function (btn) {
      if (btn.dataset.wired) return;
      btn.dataset.wired = "1";
      btn.addEventListener("click", function () {
        state.filter = btn.getAttribute("data-tr-filter") || "all";
        btns.forEach(function (b) { b.classList.toggle("is-active", b === btn); });
        renderReferences();
      });
    });
  }

  function applyTrendsLang() {
    var root = state.root || document;
    var nodes = root.querySelectorAll ? root.querySelectorAll("[data-i18n]") : [];
    nodes.forEach(function (node) {
      var key = node.getAttribute("data-i18n");
      var s = tTrends(key);
      if (s && s !== key) node.textContent = s;
    });
    /* Language switch in app.js re-runs applyLang(); this keeps the
       fragment's dynamic strings in step when the language changes. */
    renderTrends();
  }

  function mountTrends(rootEl, opts) {
    var root = rootEl || document.getElementById("trendsSection");
    if (!root) return false;
    state.root = root;
    state.mounted = true;
    if (opts && opts.lang) lang = opts.lang === "bn" ? "bn" : "en";
    wireFilters();
    wireMuseForm();
    wireGrowth();
    wireWatchlist();
    applyTrendsLang();
    refreshTrends();
    return true;
  }

  /* Expose the fragment API for the integrator (app.js loads first,
     this file second; both are classic scripts, so these names are
     global). */
  window.mountTrends = mountTrends;
  window.refreshTrends = refreshTrends;
  window.renderTrends = renderTrends;
  window.TrendsSection = {
    mountTrends: mountTrends,
    refreshTrends: refreshTrends,
    renderTrends: renderTrends,
    applyTrendsLang: applyTrendsLang,
    /* Pure logic, exported for testing / review: */
    matchScore: matchScore,
    isAllowedLink: isAllowedLink,
    extractAudioName: extractAudioName,
    extractHashtags: extractHashtags
  };
})();

/* ==================================================================
   B9 integration — B5-history (section.js, inlined verbatim; logic unchanged)
   ================================================================== */
/* B5 — History / Reports fragment.
 *
 * Public API (load after app.js, which owns the shared helpers):
 *   mountHistory(rootEl, opts) — wire the section and load history.
 *   refreshHistory()           — re-fetch snapshots and re-render.
 *   window.NVHistory           — pure logic (growth/report/goals/alerts),
 *                                exposed for the integrator / tests.
 *
 * Shared helpers come from app.js — t(), fmt(), fetchJson(), setText(),
 * $(), $$(). They are referenced as globals and guarded, so this file
 * still loads (with honest "not available" states) if app.js is absent.
 *
 * Data rules (A1 §3(5), A4 §5, A4 §8):
 *   - Dates are Asia/Kolkata calendar days. Windows anchor on the latest
 *     snapshot date. Averages divide only by days/posts that have a value;
 *     empty days never enter a numerator or denominator.
 *   - Missing value -> null -> shown as "—" (fmt). Never 0-filled.
 *   - Engagement = likes + comments + shares + saves, STRICT: if any one
 *     component is missing, that day's/post's engagement is null.
 *   - Reports: week = 7 days, month = 30 days. The previous period counts
 *     only with >= 2 snapshots, otherwise null. No snapshots at all ->
 *     ok:false, notSynced:true — never zero-filled numbers.
 *   - Goals: progressPct = floor(current/target*100), capped at 100;
 *     remaining = max(0, target-current); current null -> both null.
 *     Status is computed live (reached/active), never stored.
 *   - Alerts (A4 §5.4, verbatim thresholds): follower drop <= -5 warning,
 *     <= -20 critical; spike >= 2x the 30-day top-post average (needs >= 3
 *     prior snapshots with top-post data, average > 0); goal-near band
 *     max(100, 5% of target); watchlist growth >= 50 info / >= 200 warning
 *     (fast); milestone on 1000-multiples. No input -> the rule stays
 *     silent; alerts dedupe on (type, snapshot_date, related_media_id).
 *
 * CONNECTION POINT — P-A1-01 (A3 §5.1 #1): GET /api/snapshots is
 * LIVE in the Worker (B1-NYA, 2026-11-26). fetchSnapshots() calls
 *   GET /api/snapshots?days=365&limit=365
 * (spec: { data: [{ snapshot_date, followers, follows_count, media_count,
 * profile_views, reach, views, ... }] }, empty list + message
 * "not_yet_synced" when there is no data). A 404 means the endpoint
 * did not answer -> status "not_available", and every history-dependent
 * view shows "Not yet available" / "Not yet synced". Cron writes
 * snapshots daily (02:00 UTC = 07:30 IST); this fragment never writes.
 *
 * Posts (for reports/attribution/frequency) come from an optional provider:
 *   mountHistory(root, { getPosts: () => [{ id, timestamp, likes,
 *     comments, shares, saves, reach, views }] })
 * Without a provider, post-dependent cells honestly show "—" / "Not yet
 * synced" instead of invented posts. Goals are the user's own values,
 * stored locally only (localStorage "nv-history-goals"); no server write
 * exists for them yet (A3 §5.5 #13). Alert read-state is local only.
 *
 * No demo/sample data, no hardcoded account or number, no secret/token.
 * Integrator: merge i18n.json "history.*" keys into app.js STRINGS (en+bn)
 * and call refreshHistory() from applyLang() after the dynamic re-apply,
 * so language switches re-render dynamic text (this file also watches the
 * <html lang> attribute and re-renders as a fallback).
 */
(function () {
  "use strict";

  /* ---------------- shared helpers (app.js) ---------------- */
  var _t = (typeof t === "function") ? t : function (k) { return k; };
  var _fmt = (typeof fmt === "function") ? fmt : function (n) {
    return typeof n === "number" ? n.toLocaleString("en-US") : "—";
  };
  var _fetchJson = (typeof fetchJson === "function") ? fetchJson : null;
  var _setText = (typeof setText === "function") ? setText : function (el, txt) {
    if (el) el.textContent = txt;
  };
  var _el = (typeof $ === "function") ? $ : function (id) { return document.getElementById(id); };

  /* ---------------- constants ---------------- */
  var IST = "Asia/Kolkata";
  var HISTORY_ENDPOINT = "/api/snapshots"; /* CONNECTION POINT — P-A1-01 */
  var HISTORY_DAYS = 365;
  var RANGE_DAYS = [30, 60, 90, 365];
  var GROWTH_DAYS = [7, 30, 90, 365];
  var GOAL_STORE_KEY = "nv-history-goals";
  var ALERT_READ_KEY = "nv-history-alerts-read";
  var DAY_MS = 86400000;

  /* ---------------- IST date helpers ----------------
     Snapshot dates are YYYY-MM-DD Kolkata calendar days. Internally a
     day is an integer ordinal (days since 1970-01-01 UTC); the ordinal of
     an IST date equals the UTC ordinal of that same YYYY-MM-DD, so weekday
     math on the ordinal is IST-correct. */
  function istParts(d) {
    var parts = new Intl.DateTimeFormat("en-CA", {
      timeZone: IST, year: "numeric", month: "2-digit", day: "2-digit"
    }).formatToParts(d);
    var out = {};
    for (var i = 0; i < parts.length; i++) out[parts[i].type] = parts[i].value;
    return out; /* { year, month, day } */
  }
  function istTodayKey() {
    var p = istParts(new Date());
    return p.year + "-" + p.month + "-" + p.day;
  }
  function keyToOrdinal(key) {
    if (typeof key !== "string") return null;
    var m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(key);
    if (!m) return null;
    var ms = Date.UTC(+m[1], +m[2] - 1, +m[3]);
    if (Number.isNaN(ms)) return null;
    return Math.round(ms / DAY_MS);
  }
  function ordinalToKey(ord) {
    var d = new Date(ord * DAY_MS);
    var y = d.getUTCFullYear();
    var mo = String(d.getUTCMonth() + 1).padStart(2, "0");
    var da = String(d.getUTCDate()).padStart(2, "0");
    return y + "-" + mo + "-" + da;
  }
  function weekdayName(ord, lang) {
    var d = new Date(ord * DAY_MS);
    return new Intl.DateTimeFormat(lang === "bn" ? "bn-BD" : "en-IN", {
      weekday: "long", timeZone: "UTC"
    }).format(d);
  }
  function displayDate(key, lang) {
    var ord = keyToOrdinal(key);
    if (ord === null) return "—";
    var d = new Date(ord * DAY_MS);
    return new Intl.DateTimeFormat(lang === "bn" ? "bn-BD" : "en-IN", {
      day: "numeric", month: "short", year: "numeric", timeZone: "UTC"
    }).format(d);
  }

  /* ---------------- number helpers (A4 §0, §8) ---------------- */
  function num(v) { return typeof v === "number" && Number.isFinite(v) ? v : null; }
  function round1(v) { return v === null ? null : Math.round(v * 10) / 10; }
  function round2(v) { return v === null ? null : Math.round(v * 100) / 100; }
  function fmtPct(v, dp) {
    if (v === null || v === undefined || !Number.isFinite(v)) return "—";
    return v.toFixed(dp === 2 ? 2 : 1) + "%";
  }
  function fmtSigned(v) {
    if (v === null || v === undefined || !Number.isFinite(v)) return "—";
    return (v > 0 ? "+" : "") + _fmt(v);
  }
  /* Strict engagement: all four components must be present. */
  function strictEngagement(likes, comments, shares, saves) {
    var l = num(likes), c = num(comments), s = num(shares), sv = num(saves);
    if (l === null || c === null || s === null || sv === null) return null;
    return l + c + s + sv;
  }

  /* ---------------- snapshot normalisation ----------------
     Worker cron writes D1 `snapshots` (A3 §4.2): account_id, date,
     followers, following, views, accounts_reached, interactions,
     profile_visits, media_count, likes, comments, shares, saves.
     P-A1-01 returns them as snapshot_date + the same fields. Accept both
     `date` and `snapshot_date`, `accounts_reached` and `reach`. */
  function normalizeSnapshot(row) {
    if (!row || typeof row !== "object") return null;
    var date = row.snapshot_date || row.date || null;
    if (keyToOrdinal(date) === null) return null;
    return {
      date: date,
      followers: num(row.followers),
      following: num(row.following),
      media_count: num(row.media_count),
      views: num(row.views),
      reach: num(row.accounts_reached !== undefined ? row.accounts_reached : row.reach),
      interactions: num(row.interactions),
      profile_visits: num(row.profile_visits !== undefined ? row.profile_visits : row.profile_views),
      likes: num(row.likes),
      comments: num(row.comments),
      shares: num(row.shares),
      saves: num(row.saves),
      follows: num(row.follows),
      unfollows: num(row.unfollows),
      top_post_interactions: num(row.top_post_interactions),
      top_post_id: typeof row.top_post_id === "string" ? row.top_post_id : null,
      bio: typeof row.bio === "string" ? row.bio : null
    };
  }
  function sortSnapshots(rows) {
    var seen = {};
    var out = [];
    rows.forEach(function (r) {
      var s = normalizeSnapshot(r);
      if (!s || seen[s.date]) return;
      seen[s.date] = true;
      out.push(s);
    });
    out.sort(function (a, b) { return keyToOrdinal(a.date) - keyToOrdinal(b.date); });
    return out;
  }
  function windowRows(rows, anchorOrd, days) {
    return rows.filter(function (r) {
      var o = keyToOrdinal(r.date);
      return o !== null && o > anchorOrd - days && o <= anchorOrd;
    });
  }
  function sumField(rows, field) {
    var total = 0, n = 0;
    rows.forEach(function (r) {
      var v = num(r[field]);
      if (v !== null) { total += v; n++; }
    });
    return n === 0 ? null : total;
  }

  /* ---------------- growth (A4 §1.3) ---------------- */
  function withDeltas(rows) {
    var out = [];
    for (var i = 0; i < rows.length; i++) {
      var r = rows[i];
      var prev = i > 0 ? rows[i - 1] : null;
      var delta = null, deltaPct = null;
      if (prev && num(r.followers) !== null && num(prev.followers) !== null) {
        delta = r.followers - prev.followers;
        deltaPct = prev.followers > 0 ? round1(delta / prev.followers * 100) : null;
      }
      out.push({ row: r, delta: delta, deltaPct: deltaPct });
    }
    return out;
  }
  /* Range: 7d / 30d / 90d / 12m (= 365 days), anchored on the latest
     snapshot. periodChange = last - first followers; < 2 points -> null.
     avgDailyChange = periodChange / elapsedDays (date difference, not +1). */
  function computeGrowth(rows, days) {
    if (!rows || rows.length === 0) return null;
    var anchor = keyToOrdinal(rows[rows.length - 1].date);
    var pts = windowRows(rows, anchor, days);
    if (pts.length === 0) return null;
    var first = pts[0], last = pts[pts.length - 1];
    var periodChange = null, periodGrowthPct = null, avgDailyChange = null;
    if (pts.length >= 2 && num(first.followers) !== null && num(last.followers) !== null) {
      periodChange = last.followers - first.followers;
      periodGrowthPct = first.followers > 0 ? round1(periodChange / first.followers * 100) : null;
      var elapsed = keyToOrdinal(last.date) - keyToOrdinal(first.date);
      avgDailyChange = elapsed > 0 ? round1(periodChange / elapsed) : null;
    }
    var bestDay = null, bestDelta = null;
    withDeltas(pts).forEach(function (d) {
      if (d.delta !== null && (bestDelta === null || d.delta > bestDelta)) {
        bestDelta = d.delta; bestDay = d.row.date;
      }
    });
    return {
      points: withDeltas(pts),
      firstDate: first.date, lastDate: last.date,
      periodChange: periodChange, periodGrowthPct: periodGrowthPct,
      avgDailyChange: avgDailyChange, bestDay: bestDay, bestDelta: bestDelta,
      followersNow: num(last.followers)
    };
  }
  /* This month's unfollows: sum of unfollows on snapshots in the current
     Kolkata month (value-bearing days only; baseline rows without the
     column never enter the sum). */
  function unfollowsThisMonth(rows) {
    var today = istTodayKey().slice(0, 7);
    var total = 0, n = 0;
    rows.forEach(function (r) {
      if (r.date.slice(0, 7) === today && num(r.unfollows) !== null) {
        total += r.unfollows; n++;
      }
    });
    return n === 0 ? null : total;
  }

  /* ---------------- reports (A4 §5.2) ----------------
     week = 7 days, month = 30 days, anchored on the latest snapshot.
     Previous period = the immediately preceding equal-length window;
     it counts only with >= 2 snapshots, otherwise null. */
  function computeReport(rows, periodDays, posts) {
    if (!rows || rows.length === 0) return { ok: false, notSynced: true };
    var anchor = keyToOrdinal(rows[rows.length - 1].date);
    var cur = windowRows(rows, anchor, periodDays);
    if (cur.length === 0) return { ok: false, notSynced: true };
    var prev = windowRows(rows, anchor - periodDays, periodDays);
    var prevOk = prev.length >= 2;
    var latest = rows[rows.length - 1];
    var first = cur[0];
    var change = null, changePct = null;
    if (cur.length >= 2 && num(latest.followers) !== null && num(first.followers) !== null) {
      change = latest.followers - first.followers;
      var base = latest.followers - change; /* = first.followers */
      changePct = base > 0 ? round1(change / base * 100) : null;
    }
    var views = sumField(cur, "views");
    var reach = sumField(cur, "reach");
    var likes = sumField(cur, "likes");
    var comments = sumField(cur, "comments");
    var shares = sumField(cur, "shares");
    var saves = sumField(cur, "saves");
    var engagement = null;
    var engDays = 0;
    cur.forEach(function (r) {
      var e = strictEngagement(r.likes, r.comments, r.shares, r.saves);
      if (e !== null) { engagement = (engagement === null ? 0 : engagement) + e; engDays++; }
    });
    if (engDays === 0) engagement = null;
    var er = (engagement !== null && reach !== null && reach > 0)
      ? round2(engagement / reach * 100) : null;
    var visits = sumField(cur, "profile_visits");
    /* Posts published inside the window (IST date of posted_at). */
    var postsInWindow = [];
    (posts || []).forEach(function (p) {
      if (!p || !p.timestamp) return;
      var key = istParts(new Date(p.timestamp));
      var k = key.year + "-" + key.month + "-" + key.day;
      var o = keyToOrdinal(k);
      if (o !== null && o > anchor - periodDays && o <= anchor) postsInWindow.push(p);
    });
    var bestPost = null, bestEng = null;
    postsInWindow.forEach(function (p) {
      var e = strictEngagement(p.likes, p.comments, p.shares, p.saves);
      if (e === null) return;
      if (bestEng === null || e > bestEng ||
          (e === bestEng && num(p.views) !== null && num(bestPost.views) !== null && p.views > bestPost.views)) {
        bestEng = e; bestPost = p;
      }
    });
    var prevChange = null;
    if (prevOk) {
      var pf = prev[0], pl = prev[prev.length - 1];
      if (num(pf.followers) !== null && num(pl.followers) !== null) {
        prevChange = pl.followers - pf.followers;
      }
    }
    return {
      ok: true, notSynced: false,
      from: cur[0].date, to: cur[cur.length - 1].date,
      days: periodDays, snapshotCount: cur.length,
      followers: num(latest.followers), change: change, changePct: changePct,
      views: views, reach: reach, likes: likes, comments: comments,
      shares: shares, saves: saves, engagement: engagement, er: er,
      visits: visits, postsPublished: postsInWindow.length,
      bestPost: bestPost, bestPostEngagement: bestEng,
      prevCount: prev.length, prevChange: prevOk ? prevChange : null,
      prevComparable: prevOk
    };
  }

  /* ---------------- churn by weekday (A1 #51) ----------------
     Needs >= 4 weeks of data. "Correlation, not causation." */
  function computeChurn(rows) {
    if (!rows || rows.length < 2) return { ok: false, need: "4w" };
    var span = keyToOrdinal(rows[rows.length - 1].date) - keyToOrdinal(rows[0].date);
    if (span < 28) return { ok: false, need: "4w" };
    var byDay = {};
    withDeltas(rows).forEach(function (d) {
      if (d.delta === null) return;
      var wd = new Date(keyToOrdinal(d.row.date) * DAY_MS).getUTCDay();
      if (!byDay[wd]) byDay[wd] = { sum: 0, n: 0 };
      byDay[wd].sum += d.delta; byDay[wd].n++;
    });
    var out = [];
    for (var wd = 0; wd < 7; wd++) {
      if (!byDay[wd]) continue;
      out.push({
        weekday: wd,
        avgDelta: round1(byDay[wd].sum / byDay[wd].n),
        days: byDay[wd].n
      });
    }
    return { ok: true, rows: out };
  }

  /* ---------------- posting frequency vs growth (A1 #60) ----------------
     Calendar weeks (Monday-anchored, IST). Needs >= 8 weeks of data.
     "Correlation, not causation." */
  function computeFrequency(rows, posts) {
    if (!rows || rows.length < 2) return { ok: false, need: "8w" };
    var span = keyToOrdinal(rows[rows.length - 1].date) - keyToOrdinal(rows[0].date);
    if (span < 56) return { ok: false, need: "8w" };
    function weekStart(ord) {
      var wd = new Date(ord * DAY_MS).getUTCDay(); /* 0 Sun .. 6 Sat */
      var shift = (wd + 6) % 7; /* days since Monday */
      return ord - shift;
    }
    var weeks = {};
    rows.forEach(function (r) {
      var ws = weekStart(keyToOrdinal(r.date));
      if (!weeks[ws]) weeks[ws] = { snaps: [], posts: 0 };
      weeks[ws].snaps.push(r);
    });
    (posts || []).forEach(function (p) {
      if (!p || !p.timestamp) return;
      var k = istParts(new Date(p.timestamp));
      var o = keyToOrdinal(k.year + "-" + k.month + "-" + k.day);
      if (o === null) return;
      var ws = weekStart(o);
      if (weeks[ws]) weeks[ws].posts++;
    });
    var out = [];
    Object.keys(weeks).sort(function (a, b) { return a - b; }).forEach(function (ws) {
      var w = weeks[ws];
      var change = null;
      if (w.snaps.length >= 2 &&
          num(w.snaps[0].followers) !== null && num(w.snaps[w.snaps.length - 1].followers) !== null) {
        change = w.snaps[w.snaps.length - 1].followers - w.snaps[0].followers;
      }
      out.push({ weekStart: ordinalToKey(+ws), posts: w.posts, change: change });
    });
    return { ok: true, rows: out };
  }

  /* ---------------- post-level attribution (A1 #43) ----------------
     Net follower change 24h and 48h after each post. Needs >= 2 snapshots
     around the post; uncertain when two posts share a window. */
  function computeAttribution(rows, posts) {
    if (!rows || rows.length === 0) return { ok: false, notSynced: true };
    var byDate = {};
    rows.forEach(function (r) { byDate[r.date] = r; });
    var out = [];
    (posts || []).forEach(function (p) {
      if (!p || !p.timestamp) return;
      var k = istParts(new Date(p.timestamp));
      var ord = keyToOrdinal(k.year + "-" + k.month + "-" + k.day);
      if (ord === null) return;
      var base = byDate[ordinalToKey(ord)];
      var d24 = byDate[ordinalToKey(ord + 1)];
      var d48 = byDate[ordinalToKey(ord + 2)];
      if (!base || num(base.followers) === null) return;
      var c24 = (d24 && num(d24.followers) !== null) ? d24.followers - base.followers : null;
      var c48 = (d48 && num(d48.followers) !== null) ? d48.followers - base.followers : null;
      if (c24 === null && c48 === null) return;
      out.push({ post: p, change24: c24, change48: c48, uncertain: false });
    });
    /* Mark uncertainty: another post within +-2 days of this one. */
    for (var i = 0; i < out.length; i++) {
      for (var j = 0; j < out.length; j++) {
        if (i === j) continue;
        var a = new Date(out[i].post.timestamp).getTime();
        var b = new Date(out[j].post.timestamp).getTime();
        if (Math.abs(a - b) <= 2 * DAY_MS) { out[i].uncertain = true; break; }
      }
    }
    return { ok: true, rows: out };
  }

  /* ---------------- weekly digest (A1 #61) ----------------
     Template text only — never AI analysis. Built from the report only. */
  function buildDigest(report) {
    if (!report || !report.ok) return null;
    var parts = [];
    if (report.change !== null) {
      parts.push(_t("history.digestChange", {
        n: fmtSigned(report.change),
        pct: report.changePct === null ? "—" : fmtPct(report.changePct, 1)
      }));
    }
    if (report.views !== null) parts.push(_t("history.digestViews", { n: _fmt(report.views) }));
    if (report.bestPost) {
      parts.push(_t("history.digestBest", { n: _fmt(report.bestPostEngagement) }));
    }
    return parts.length ? parts.join(" ") : null;
  }

  /* ---------------- goals (A4 §5.3) ---------------- */
  function loadGoals() {
    try {
      var raw = window.localStorage.getItem(GOAL_STORE_KEY);
      var arr = raw ? JSON.parse(raw) : [];
      return Array.isArray(arr) ? arr.filter(function (g) {
        return g && (g.type === "followers" || g.type === "monthly_views" || g.type === "posts_per_month")
          && typeof g.target === "number" && g.target > 0;
      }) : [];
    } catch (e) { return []; }
  }
  function saveGoals(goals) {
    try { window.localStorage.setItem(GOAL_STORE_KEY, JSON.stringify(goals)); } catch (e) { /* ignore */ }
  }
  function goalCurrent(type, rows, posts) {
    if (!rows || rows.length === 0) return null;
    if (type === "followers") return num(rows[rows.length - 1].followers);
    if (type === "monthly_views") {
      var anchor = keyToOrdinal(rows[rows.length - 1].date);
      return sumField(windowRows(rows, anchor, 30), "views");
    }
    if (type === "posts_per_month") {
      if (!posts) return null; /* no post source -> unknown, never 0 */
      var month = istTodayKey().slice(0, 7);
      var n = 0, dated = false;
      posts.forEach(function (p) {
        if (!p || !p.timestamp) return;
        dated = true;
        var k = istParts(new Date(p.timestamp));
        if ((k.year + "-" + k.month) === month) n++;
      });
      return dated ? n : null;
    }
    return null;
  }
  /* progressPct = floor(current/target*100), capped at 100;
     remaining = max(0, target-current); current null -> both null. */
  function goalProgress(type, current, target) {
    if (current === null || current === undefined || target <= 0) {
      return { current: current === undefined ? null : current, progressPct: null, remaining: null, status: "active" };
    }
    return {
      current: current,
      progressPct: Math.min(100, Math.floor(current / target * 100)),
      remaining: Math.max(0, target - current),
      status: current >= target ? "reached" : "active"
    };
  }

  /* ---------------- alerts (A4 §5.4 — thresholds verbatim) ---------------- */
  function alertKey(a) { return [a.type, a.snapshot_date, a.related_media_id || ""].join("|"); }
  function loadReadAlerts() {
    try {
      var raw = window.localStorage.getItem(ALERT_READ_KEY);
      var arr = raw ? JSON.parse(raw) : [];
      return Array.isArray(arr) ? arr : [];
    } catch (e) { return []; }
  }
  function saveReadAlerts(keys) {
    try { window.localStorage.setItem(ALERT_READ_KEY, JSON.stringify(keys)); } catch (e) { /* ignore */ }
  }
  /* Follower drop: one-day delta <= -5 warning, <= -20 critical.
     Needs the previous day's snapshot; no input -> silent. */
  function evaluateFollowerDrop(rows) {
    var out = [];
    withDeltas(rows).forEach(function (d) {
      if (d.delta === null) return;
      var sev = d.delta <= -20 ? "critical" : (d.delta <= -5 ? "warning" : null);
      if (!sev) return;
      out.push({
        type: "follower_drop", severity: sev, snapshot_date: d.row.date,
        related_media_id: null, metric: d.delta, threshold: sev === "critical" ? -20 : -5,
        titleKey: "history.alertFollowerDrop",
        messageKey: "history.alertFollowerDropMsg",
        vars: { n: _fmt(Math.abs(d.delta)), date: displayDate(d.row.date) }
      });
    });
    return out;
  }
  /* Engagement spike: today's top post >= 2x the 30-day average of top
     posts. Base needs >= 3 prior snapshots with top-post data, avg > 0. */
  function evaluateSpike(rows) {
    var out = [];
    for (var i = 0; i < rows.length; i++) {
      var r = rows[i];
      var today = num(r.top_post_interactions);
      if (today === null) continue;
      var prior = [];
      for (var j = Math.max(0, i - 30); j < i; j++) {
        var v = num(rows[j].top_post_interactions);
        if (v !== null) prior.push(v);
      }
      if (prior.length < 3) continue;
      var avg = prior.reduce(function (a, b) { return a + b; }, 0) / prior.length;
      if (!(avg > 0)) continue;
      if (today >= 2 * avg) {
        out.push({
          type: "engagement_spike", severity: "info", snapshot_date: r.date,
          related_media_id: r.top_post_id, metric: round1(today / avg), threshold: 2,
          titleKey: "history.alertSpike",
          messageKey: "history.alertSpikeMsg",
          vars: { n: String(round1(today / avg)) }
        });
      }
    }
    return out;
  }
  /* Goal alerts: follower goal reached -> success; remaining <=
     max(100, 5% of target) -> info near. No goal -> next 500-multiple
     milestone, remaining <= 100 -> info near. */
  function evaluateGoalAlerts(rows, goals) {
    var out = [];
    if (!rows || rows.length === 0) return out;
    var followers = num(rows[rows.length - 1].followers);
    if (followers === null) return out;
    var date = rows[rows.length - 1].date;
    var fGoals = goals.filter(function (g) { return g.type === "followers"; });
    if (fGoals.length) {
      fGoals.forEach(function (g) {
        if (followers >= g.target) {
          out.push({
            type: "goal_reached", severity: "success", snapshot_date: date,
            related_media_id: null, metric: followers, threshold: g.target,
            titleKey: "history.alertGoalReached",
            messageKey: "history.alertGoalReachedMsg",
            vars: { n: _fmt(g.target) }
          });
        } else {
          var remaining = g.target - followers;
          var band = Math.max(100, g.target * 0.05);
          if (remaining <= band) {
            out.push({
              type: "goal_near", severity: "info", snapshot_date: date,
              related_media_id: null, metric: remaining, threshold: band,
              titleKey: "history.alertGoalNear",
              messageKey: "history.alertGoalNearMsg",
              vars: { n: _fmt(remaining) }
            });
          }
        }
      });
    } else {
      var next = (Math.floor(followers / 500) + 1) * 500;
      var rem = next - followers;
      if (rem <= 100) {
        out.push({
          type: "goal_near", severity: "info", snapshot_date: date,
          related_media_id: null, metric: rem, threshold: 100,
          titleKey: "history.alertGoalNear",
          messageKey: "history.alertGoalNearMsg",
          vars: { n: _fmt(rem) }
        });
      }
    }
    return out;
  }
  /* Watchlist alerts (A4 §5.4): new post (unseen media id, or media_count
     up); follower growth >= 50 info, >= 200 warning (fast); 1000-multiple
     milestone crossed. Like/comment counts are shown only when the fetch
     carried them — never "0 likes". There is no watchlist read endpoint
     yet (A3 §5.5 #15), so the UI passes no entries and this returns []. */
  function evaluateWatchlistAlerts(entries) {
    var out = [];
    (entries || []).forEach(function (w) {
      if (!w || typeof w.username !== "string") return;
      if (w.isNewPost) {
        out.push({
          type: "watch_new_post", severity: "info", snapshot_date: w.date || istTodayKey(),
          related_media_id: w.media_id || null, metric: null, threshold: null,
          titleKey: "history.alertWatchNewPost",
          messageKey: "history.alertWatchNewPostMsg",
          vars: { username: w.username }
        });
      }
      if (num(w.prevFollowers) !== null && num(w.currFollowers) !== null) {
        var gain = w.currFollowers - w.prevFollowers;
        var sev = gain >= 200 ? "warning" : (gain >= 50 ? "info" : null);
        if (sev) {
          out.push({
            type: "watch_growth", severity: sev, snapshot_date: w.date || istTodayKey(),
            related_media_id: null, metric: gain, threshold: sev === "warning" ? 200 : 50,
            titleKey: sev === "warning" ? "history.alertWatchFast" : "history.alertWatchGrowth",
            messageKey: sev === "warning" ? "history.alertWatchFastMsg" : "history.alertWatchGrowthMsg",
            vars: { username: w.username, n: _fmt(gain) }
          });
        }
        var prevM = Math.floor(w.prevFollowers / 1000), currM = Math.floor(w.currFollowers / 1000);
        if (currM > prevM) {
          out.push({
            type: "watch_milestone", severity: "info", snapshot_date: w.date || istTodayKey(),
            related_media_id: null, metric: currM * 1000, threshold: currM * 1000,
            titleKey: "history.alertMilestone",
            messageKey: "history.alertMilestoneMsg",
            vars: { username: w.username, n: _fmt(currM * 1000) }
          });
        }
      }
    });
    return out;
  }
  function dedupeAlerts(alerts) {
    var seen = {}, out = [];
    alerts.forEach(function (a) {
      var k = alertKey(a);
      if (seen[k]) return;
      seen[k] = true; out.push(a);
    });
    return out;
  }
  function computeAlerts(rows, goals, watchEntries) {
    if (!rows || rows.length === 0) return [];
    return dedupeAlerts(
      evaluateFollowerDrop(rows)
        .concat(evaluateSpike(rows))
        .concat(evaluateGoalAlerts(rows, goals))
        .concat(evaluateWatchlistAlerts(watchEntries || []))
    );
  }

  /* ---------------- export (A4 §5.5) ----------------
     Period week (7d) / month (30d); the report summary + one row per
     snapshot day + one row per post published in the period. Client-side
     CSV download or print-as-PDF. < 2 snapshots in the period ->
     ok:false, error "not_synced", no rows, no file. */
  function buildExportRows(report, rows, posts) {
    if (!report || !report.ok || report.snapshotCount < 2) {
      return { ok: false, error: "not_synced" };
    }
    var anchor = keyToOrdinal(report.to);
    var days = windowRows(rows, anchor, report.days);
    var csv = [];
    csv.push(["date", "followers", "views", "reach", "profile_visits", "likes", "comments", "shares", "saves"]);
    days.forEach(function (r) {
      csv.push([r.date, r.followers, r.views, r.reach, r.profile_visits, r.likes, r.comments, r.shares, r.saves]
        .map(function (v) { return v === null || v === undefined ? "" : String(v); }));
    });
    csv.push([]);
    csv.push(["post_id", "posted_at_ist", "likes", "comments", "shares", "saves", "views", "reach"]);
    (posts || []).forEach(function (p) {
      if (!p || !p.timestamp) return;
      var k = istParts(new Date(p.timestamp));
      var key = k.year + "-" + k.month + "-" + k.day;
      var o = keyToOrdinal(key);
      if (o === null || o <= anchor - report.days || o > anchor) return;
      csv.push([p.id || "", key,
        p.likes === undefined ? "" : p.likes, p.comments === undefined ? "" : p.comments,
        p.shares === undefined ? "" : p.shares, p.saves === undefined ? "" : p.saves,
        p.views === undefined ? "" : p.views, p.reach === undefined ? "" : p.reach]
        .map(function (v) { return String(v); }));
    });
    var text = csv.map(function (row) {
      return row.map(function (cell) {
        var s = String(cell);
        return /[",\n]/.test(s) ? '"' + s.replace(/"/g, '""') + '"' : s;
      }).join(",");
    }).join("\n");
    return { ok: true, text: text, days: days.length };
  }
  function downloadFile(name, text, mime) {
    var blob = new Blob([text], { type: mime || "text/csv;charset=utf-8" });
    var url = URL.createObjectURL(blob);
    var a = document.createElement("a");
    a.href = url; a.download = name;
    document.body.appendChild(a); a.click();
    setTimeout(function () { document.body.removeChild(a); URL.revokeObjectURL(url); }, 0);
  }

  /* ---------------- fetch (CONNECTION POINT — P-A1-01) ---------------- */
  function fetchSnapshots() {
    if (!_fetchJson) return Promise.resolve({ status: "error", rows: null });
    return _fetchJson(HISTORY_ENDPOINT + "?days=" + HISTORY_DAYS + "&limit=" + HISTORY_DAYS)
      .then(function (r) {
        if (!r || !r.res) return { status: "error", rows: null };
        if (r.res.status === 404) return { status: "not_available", rows: null };
        if (!r.res.ok) return { status: "error", rows: null };
        var list = (r.data && Array.isArray(r.data.data)) ? r.data.data
          : (r.data && Array.isArray(r.data.snapshots)) ? r.data.snapshots : null;
        if (list === null) return { status: "error", rows: null };
        var rows = sortSnapshots(list);
        if (rows.length === 0) return { status: "not_synced", rows: [] };
        return { status: "ready", rows: rows };
      })
      .catch(function () { return { status: "error", rows: null }; });
  }

  /* ---------------- section state + rendering ---------------- */
  var state = {
    mounted: false, root: null, getPosts: null, watchEntries: null,
    status: "loading", /* loading | not_available | not_synced | ready | error */
    rows: null, rangeDays: 30, growthDays: 30,
    reportPeriod: "week", exportPeriod: "week",
    goals: [], alerts: [], readKeys: []
  };
  function langNow() {
    return (document.documentElement.getAttribute("lang") === "bn") ? "bn" : "en";
  }
  function q(sel) {
    return state.root ? state.root.querySelector(sel) : null;
  }
  function showState(el, key, isError) {
    if (!el) return;
    if (!key) { el.hidden = true; el.textContent = ""; return; }
    el.hidden = false;
    el.classList.toggle("is-danger", !!isError);
    _setText(el, _t(key));
  }
  function setSwitch(groupEl, attr, value) {
    if (!groupEl) return;
    Array.prototype.forEach.call(groupEl.querySelectorAll("button"), function (b) {
      var on = String(b.getAttribute(attr)) === String(value);
      b.classList.toggle("is-active", on);
      b.setAttribute("aria-pressed", on ? "true" : "false");
    });
  }
  function td(text, cls) {
    var c = document.createElement("td");
    if (cls) c.className = cls;
    c.textContent = text;
    return c;
  }
  function renderStatus() {
    var el = q("#histStatus");
    var lang = langNow();
    if (state.status === "loading") { showState(el, "history.loading"); return; }
    if (state.status === "not_available") { showState(el, "history.notAvailable", true); return; }
    if (state.status === "not_synced") { showState(el, "history.notSynced"); return; }
    if (state.status === "error") { showState(el, "history.statusError", true); return; }
    if (state.status === "ready" && state.rows && state.rows.length) {
      el.hidden = false;
      el.classList.remove("is-danger");
      _setText(el, _t("history.statusReady", {
        n: state.rows.length,
        from: displayDate(state.rows[0].date, lang),
        to: displayDate(state.rows[state.rows.length - 1].date, lang)
      }));
    }
  }
  function renderHistory() {
    var lang = langNow();
    var rows = state.rows || [];
    var growth = rows.length ? computeGrowth(rows, state.growthDays) : null;
    _setText(q("#histFollowersNow"), growth ? _fmt(growth.followersNow) : "—");
    _setText(q("#histChange"), growth ? fmtSigned(growth.periodChange) : "—");
    _setText(q("#histChangePct"), growth ? fmtPct(growth.periodGrowthPct, 1) : "—");
    _setText(q("#histAvgDaily"), growth ? fmtSigned(growth.avgDailyChange) : "—");
    _setText(q("#histBestDay"), growth && growth.bestDay ? displayDate(growth.bestDay, lang) : "—");
    _setText(q("#histUnfollowsMonth"), rows.length ? _fmt(unfollowsThisMonth(rows)) : "—");
    var anchor = rows.length ? keyToOrdinal(rows[rows.length - 1].date) : null;
    var shown = anchor !== null ? windowRows(rows, anchor, state.rangeDays) : [];
    var body = q("#histTableBody");
    if (body) {
      body.textContent = "";
      if (!shown.length) {
        var tr = document.createElement("tr");
        var c = document.createElement("td");
        c.colSpan = 7; c.className = "muted center";
        c.textContent = state.status === "not_available" ? _t("history.notAvailable")
          : state.status === "not_synced" ? _t("history.notSynced")
          : _t("history.emptyHistory");
        tr.appendChild(c); body.appendChild(tr);
      } else {
        withDeltas(shown).slice().reverse().forEach(function (d) {
          var r = d.row;
          var tr = document.createElement("tr");
          tr.appendChild(td(displayDate(r.date, lang)));
          tr.appendChild(td(_fmt(num(r.followers))));
          tr.appendChild(td(fmtSigned(d.delta), d.delta === null ? "" : (d.delta > 0 ? "hist-up" : (d.delta < 0 ? "hist-down" : ""))));
          tr.appendChild(td(d.deltaPct === null ? "—" : fmtPct(d.deltaPct, 1), d.deltaPct === null ? "" : (d.deltaPct > 0 ? "hist-up" : (d.deltaPct < 0 ? "hist-down" : ""))));
          tr.appendChild(td(_fmt(num(r.views))));
          tr.appendChild(td(_fmt(num(r.reach))));
          tr.appendChild(td(_fmt(num(r.profile_visits))));
          body.appendChild(tr);
        });
      }
    }
    var daysEl = q("#histDaysWithData");
    if (daysEl) {
      _setText(daysEl, rows.length
        ? _t("history.daysWithData") + ": " + _fmt(shown.length)
        : "");
    }
    /* Churn by weekday (>= 4 weeks) */
    var churn = computeChurn(rows);
    var churnState = q("#histChurnState"), churnTable = q("#histChurnTable"), churnBody = q("#histChurnBody");
    if (churnState) churnState.hidden = churn.ok;
    if (churnTable) churnTable.hidden = !churn.ok;
    if (churn.ok && churnBody) {
      churnBody.textContent = "";
      churn.rows.forEach(function (r) {
        var tr = document.createElement("tr");
        tr.appendChild(td(weekdayName(r.weekday, lang)));
        tr.appendChild(td(fmtSigned(r.avgDelta), r.avgDelta > 0 ? "hist-up" : (r.avgDelta < 0 ? "hist-down" : "")));
        churnBody.appendChild(tr);
      });
    }
    /* Frequency vs growth (>= 8 weeks) */
    var posts = getPostsSafe();
    var freq = computeFrequency(rows, posts);
    var freqState = q("#histFreqState"), freqTable = q("#histFreqTable"), freqBody = q("#histFreqBody");
    if (freqState) freqState.hidden = freq.ok;
    if (freqTable) freqTable.hidden = !freq.ok;
    if (freq.ok && freqBody) {
      freqBody.textContent = "";
      freq.rows.forEach(function (r) {
        var tr = document.createElement("tr");
        tr.appendChild(td(displayDate(r.weekStart, lang)));
        tr.appendChild(td(_fmt(r.posts)));
        tr.appendChild(td(fmtSigned(r.change), r.change === null ? "" : (r.change > 0 ? "hist-up" : (r.change < 0 ? "hist-down" : ""))));
        freqBody.appendChild(tr);
      });
    }
  }
  function renderReport() {
    var lang = langNow();
    var rows = state.rows || [];
    var posts = getPostsSafe();
    var days = state.reportPeriod === "month" ? 30 : 7;
    var rep = computeReport(rows, days, posts);
    _setText(q("#histReportRange"), rep.ok ? displayDate(rep.from, lang) + " – " + displayDate(rep.to, lang) : "—");
    _setText(q("#histRepFollowers"), rep.ok ? _fmt(rep.followers) : "—");
    _setText(q("#histRepChange"), rep.ok ? fmtSigned(rep.change) : "—");
    _setText(q("#histRepViews"), rep.ok ? _fmt(rep.views) : "—");
    _setText(q("#histRepReach"), rep.ok ? _fmt(rep.reach) : "—");
    _setText(q("#histRepEngagement"), rep.ok ? _fmt(rep.engagement) : "—");
    _setText(q("#histRepEr"), rep.ok ? fmtPct(rep.er, 2) : "—");
    _setText(q("#histRepVisits"), rep.ok ? _fmt(rep.visits) : "—");
    _setText(q("#histRepPosts"), rep.ok ? _fmt(rep.postsPublished) : "—");
    _setText(q("#histRepBestPost"), rep.ok && rep.bestPost ? _fmt(rep.bestPostEngagement) : "—");
    _setText(q("#histPrevPeriod"), rep.ok && rep.prevComparable ? fmtSigned(rep.prevChange) : "—");
    var prevNone = q("#histPrevNone");
    if (prevNone) prevNone.hidden = !(rep.ok && !rep.prevComparable);
    /* Attribution */
    var attr = computeAttribution(rows, posts);
    var attrState = q("#histAttrState"), attrTable = q("#histAttrTable"), attrBody = q("#histAttrBody");
    if (attrState) {
      if (!attr.ok) { attrState.hidden = false; _setText(attrState, _t("history.notSynced")); }
      else if (!attr.rows.length) { attrState.hidden = true; }
      else attrState.hidden = true;
    }
    if (attrTable) attrTable.hidden = !(attr.ok && attr.rows.length > 0);
    if (attr.ok && attrBody) {
      attrBody.textContent = "";
      attr.rows.forEach(function (a) {
        var tr = document.createElement("tr");
        var label = a.post.caption ? String(a.post.caption).slice(0, 60) : (a.post.id || "—");
        tr.appendChild(td(label + (a.uncertain ? " *" : "")));
        tr.appendChild(td(fmtSigned(a.change24), a.change24 === null ? "" : (a.change24 > 0 ? "hist-up" : (a.change24 < 0 ? "hist-down" : ""))));
        tr.appendChild(td(fmtSigned(a.change48), a.change48 === null ? "" : (a.change48 > 0 ? "hist-up" : (a.change48 < 0 ? "hist-down" : ""))));
        attrBody.appendChild(tr);
      });
    }
    /* Digest (template text only) */
    var digest = buildDigest(rep);
    var digestEl = q("#histDigest");
    if (digestEl) _setText(digestEl, digest || _t("history.digestEmpty"));
    return rep;
  }
  function renderGoals() {
    var rows = state.rows || [];
    var posts = getPostsSafe();
    var list = q("#histGoalList");
    var none = q("#histGoalsState");
    if (none) none.hidden = state.goals.length > 0;
    if (!list) return;
    list.textContent = "";
    state.goals.forEach(function (g) {
      var current = goalCurrent(g.type, rows, posts);
      var p = goalProgress(g.type, current, g.target);
      var li = document.createElement("li");
      li.className = "hist-goal-item";
      var head = document.createElement("div");
      head.className = "hist-goal-head";
      var name = document.createElement("strong");
      name.textContent = _t("history.goal" + (g.type === "followers" ? "Followers" : g.type === "monthly_views" ? "Views" : "Posts"));
      head.appendChild(name);
      var st = document.createElement("span");
      st.className = "muted small";
      st.textContent = p.status === "reached" ? _t("history.goalReached") : _t("history.goalActive");
      head.appendChild(st);
      li.appendChild(head);
      var bar = document.createElement("div");
      bar.className = "hist-goal-bar";
      var fill = document.createElement("span");
      fill.style.width = (p.progressPct === null ? 0 : p.progressPct) + "%";
      bar.appendChild(fill);
      li.appendChild(bar);
      var meta = document.createElement("div");
      meta.className = "muted small hist-goal-meta";
      meta.textContent = p.progressPct === null
        ? _t("history.goalNeedData")
        : _t("history.goalProgress") + ": " + p.progressPct + "% · "
          + _t("history.goalRemaining") + ": " + _fmt(p.remaining)
          + " · " + _fmt(p.current) + " / " + _fmt(g.target);
      li.appendChild(meta);
      var del = document.createElement("button");
      del.type = "button"; del.className = "link-btn";
      del.textContent = _t("history.goalDelete");
      del.addEventListener("click", function () {
        state.goals = state.goals.filter(function (x) { return x.id !== g.id; });
        saveGoals(state.goals);
        renderGoals(); renderAlerts();
      });
      li.appendChild(del);
      list.appendChild(li);
    });
  }
  function renderAlerts() {
    var list = q("#histAlertList");
    var none = q("#histAlertsState");
    var unreadEl = q("#histAlertsUnread");
    var badge = q("#histAlertsBadge");
    var unread = state.alerts.filter(function (a) {
      return state.readKeys.indexOf(alertKey(a)) === -1;
    });
    if (unreadEl) _setText(unreadEl, state.alerts.length ? _t("history.alertsUnread", { n: unread.length }) : "");
    if (badge) {
      badge.hidden = unread.length === 0;
      badge.textContent = String(unread.length);
    }
    if (none) none.hidden = state.alerts.length > 0;
    if (!list) return;
    list.textContent = "";
    state.alerts.forEach(function (a) {
      var li = document.createElement("li");
      li.className = "hist-alert-item hist-sev-" + a.severity;
      if (state.readKeys.indexOf(alertKey(a)) !== -1) li.classList.add("is-read");
      var title = document.createElement("strong");
      title.textContent = _t(a.titleKey) + " — " + _t("history.severity" + a.severity.charAt(0).toUpperCase() + a.severity.slice(1));
      li.appendChild(title);
      var msg = document.createElement("p");
      msg.className = "muted small";
      msg.textContent = _t(a.messageKey, a.vars || {});
      li.appendChild(msg);
      var meta = document.createElement("p");
      meta.className = "muted small";
      meta.textContent = displayDate(a.snapshot_date, langNow());
      li.appendChild(meta);
      var btn = document.createElement("button");
      btn.type = "button"; btn.className = "link-btn";
      btn.textContent = _t("history.alertMarkRead");
      btn.addEventListener("click", function () {
        var k = alertKey(a);
        if (state.readKeys.indexOf(k) === -1) state.readKeys.push(k);
        saveReadAlerts(state.readKeys);
        renderAlerts();
      });
      li.appendChild(btn);
      list.appendChild(li);
    });
  }
  /* B2-NEW — best/worst days, 30/60/90-day growth, history coverage,
     bio change tracker. All from state.rows (GET /api/snapshots).
     No rows -> honest "Not yet synced". */
  function b2nHistRow(cells) {
    var tr = document.createElement("tr");
    cells.forEach(function (c) {
      var tdEl = document.createElement("td");
      if (c && typeof c === "object") {
        tdEl.textContent = c.text;
        if (c.cls) tdEl.className = c.cls;
      } else {
        tdEl.textContent = c;
      }
      tr.appendChild(tdEl);
    });
    return tr;
  }
  function renderBestWorst() {
    var rows = state.rows || [];
    var bestBody = q("#histBestBody"), worstBody = q("#histWorstBody");
    var bestTable = q("#histBestTable"), worstTable = q("#histWorstTable");
    var st = q("#histBestWorstState");
    if (!bestBody || !worstBody) return;
    bestBody.textContent = "";
    worstBody.textContent = "";
    var deltas = withDeltas(rows).filter(function (d) { return d.delta !== null; });
    if (deltas.length < 2) {
      if (bestTable) bestTable.hidden = true;
      if (worstTable) worstTable.hidden = true;
      if (st) {
        _setText(st, _t("history.b2n.notSynced"));
        st.hidden = false;
      }
      return;
    }
    if (st) st.hidden = true;
    if (bestTable) bestTable.hidden = false;
    if (worstTable) worstTable.hidden = false;
    var lang = langNow();
    var sorted = deltas.slice().sort(function (a, b) { return b.delta - a.delta; });
    sorted.slice(0, 5).forEach(function (d) {
      bestBody.appendChild(b2nHistRow([
        displayDate(d.row.date, lang),
        { text: fmtSigned(d.delta), cls: d.delta > 0 ? "hist-up" : (d.delta < 0 ? "hist-down" : "") }
      ]));
    });
    sorted.slice(-5).reverse().forEach(function (d) {
      worstBody.appendChild(b2nHistRow([
        displayDate(d.row.date, lang),
        { text: fmtSigned(d.delta), cls: d.delta > 0 ? "hist-up" : (d.delta < 0 ? "hist-down" : "") }
      ]));
    });
  }
  function renderPeriodGrowth() {
    var rows = state.rows || [];
    var body = q("#histPeriodBody"), table = q("#histPeriodTable"), st = q("#histPeriodState");
    if (!body) return;
    body.textContent = "";
    if (rows.length < 2) {
      if (table) table.hidden = true;
      if (st) { _setText(st, _t("history.b2n.notSynced")); st.hidden = false; }
      return;
    }
    if (st) st.hidden = true;
    if (table) table.hidden = false;
    var last = rows[rows.length - 1];
    var anchorOrd = keyToOrdinal(last.date);
    [30, 60, 90].forEach(function (n) {
      var base = null;
      for (var i = rows.length - 1; i >= 0; i--) {
        if (keyToOrdinal(rows[i].date) <= anchorOrd - n) { base = rows[i]; break; }
      }
      var changeTxt = "\u2014", pctTxt = "\u2014";
      if (base && base.followers !== null && last.followers !== null) {
        var change = last.followers - base.followers;
        changeTxt = fmtSigned(change);
        pctTxt = base.followers > 0
          ? fmtPct(Math.round(change / base.followers * 1000) / 10, 1) : "\u2014";
      }
      body.appendChild(b2nHistRow([
        _t("history.b2n.periodDays", { n: n }), changeTxt, pctTxt
      ]));
    });
  }
  function renderCoverage() {
    var rows = state.rows || [];
    var st = q("#histCoverageState");
    if (rows.length === 0) {
      _setText(q("#histCovSnapshots"), "\u2014");
      _setText(q("#histCovRange"), "\u2014");
      _setText(q("#histCovMissing"), "\u2014");
      _setText(q("#histCovLatest"), "\u2014");
      if (st) { _setText(st, _t("history.b2n.notSynced")); st.hidden = false; }
      return;
    }
    if (st) st.hidden = true;
    var first = rows[0], last = rows[rows.length - 1];
    var span = keyToOrdinal(last.date) - keyToOrdinal(first.date) + 1;
    _setText(q("#histCovSnapshots"), _fmt(rows.length));
    _setText(q("#histCovRange"), first.date + " \u2013 " + last.date);
    _setText(q("#histCovMissing"), _fmt(Math.max(0, span - rows.length)));
    _setText(q("#histCovLatest"), last.date);
  }
  function renderBio() {
    var rows = state.rows || [];
    var body = q("#histBioBody"), table = q("#histBioTable"), st = q("#histBioState");
    if (!body) return;
    body.textContent = "";
    var withBio = rows.filter(function (r) { return typeof r.bio === "string" && r.bio !== ""; });
    if (withBio.length === 0) {
      if (table) table.hidden = true;
      if (st) { _setText(st, _t("history.b2n.bioNotSaved")); st.hidden = false; }
      return;
    }
    var deltas = withDeltas(rows);
    var byDate = {};
    deltas.forEach(function (d) { byDate[d.row.date] = d.delta; });
    function windowChange(ord, from, to) {
      var sum = 0, n = 0;
      rows.forEach(function (r) {
        var o = keyToOrdinal(r.date);
        if (o > from && o <= to && byDate[r.date] !== null && byDate[r.date] !== undefined) {
          sum += byDate[r.date]; n++;
        }
      });
      return n === 0 ? null : sum;
    }
    var changes = [];
    var prevBio = null;
    rows.forEach(function (r) {
      if (typeof r.bio !== "string" || r.bio === "") return;
      if (prevBio !== null && r.bio !== prevBio) {
        changes.push({ date: r.date, before: prevBio, after: r.bio });
      }
      prevBio = r.bio;
    });
    if (!changes.length) {
      if (table) table.hidden = true;
      if (st) { _setText(st, _t("history.b2n.bioNoChange")); st.hidden = false; }
      return;
    }
    if (st) st.hidden = true;
    if (table) table.hidden = false;
    changes.forEach(function (ch) {
      var ord = keyToOrdinal(ch.date);
      var before = windowChange(ord, ord - 7, ord);
      var after = windowChange(ord, ord, ord + 7);
      body.appendChild(b2nHistRow([
        ch.date,
        (ch.before.slice(0, 40) + " \u2192 " + ch.after.slice(0, 40)),
        before === null ? "\u2014" : fmtSigned(before),
        after === null ? "\u2014" : fmtSigned(after)
      ]));
    });
  }

  function renderAll() {
    renderStatus();
    renderHistory();
    renderReport();
    renderGoals();
    renderAlerts();
    renderBestWorst();
    renderPeriodGrowth();
    renderCoverage();
    renderBio();
  }
  function getPostsSafe() {
    if (typeof state.getPosts !== "function") return null;
    try {
      var p = state.getPosts();
      return Array.isArray(p) ? p : null;
    } catch (e) { return null; }
  }
  function refreshAlerts() {
    state.alerts = computeAlerts(state.rows || [], state.goals, state.watchEntries || []);
  }

  /* ---------------- public API ---------------- */
  function refreshHistory() {
    if (!state.mounted) return Promise.resolve(false);
    state.status = "loading";
    renderStatus();
    return fetchSnapshots().then(function (r) {
      state.status = r.status;
      state.rows = r.rows;
      refreshAlerts();
      renderAll();
      return r.status === "ready";
    });
  }
  function mountHistory(rootEl, opts) {
    var root = rootEl || _el("historySection");
    if (!root || root.dataset.histWired) return false;
    root.dataset.histWired = "1";
    state.mounted = true;
    state.root = root;
    state.goals = loadGoals();
    state.readKeys = loadReadAlerts();
    if (opts) {
      if (typeof opts.getPosts === "function") state.getPosts = opts.getPosts;
      if (Array.isArray(opts.watchEntries)) state.watchEntries = opts.watchEntries;
    }
    function wireSwitch(id, attr, apply) {
      var g = root.querySelector(id);
      if (!g) return;
      g.addEventListener("click", function (ev) {
        var b = ev.target.closest("button");
        if (!b) return;
        apply(b.getAttribute(attr));
        setSwitch(g, attr, b.getAttribute(attr));
        renderAll();
      });
    }
    wireSwitch("#histRangeSwitch", "data-hist-range", function (v) {
      if (RANGE_DAYS.indexOf(+v) !== -1) state.rangeDays = +v;
    });
    wireSwitch("#histGrowthSwitch", "data-hist-growth", function (v) {
      if (GROWTH_DAYS.indexOf(+v) !== -1) state.growthDays = +v;
    });
    wireSwitch("#histReportSwitch", "data-hist-report", function (v) {
      if (v === "week" || v === "month") state.reportPeriod = v;
    });
    wireSwitch("#histExportSwitch", "data-hist-export", function (v) {
      if (v === "week" || v === "month") state.exportPeriod = v;
    });
    var retry = root.querySelector("#histRetryBtn");
    if (retry) retry.addEventListener("click", function () { refreshHistory(); });
    var markAll = root.querySelector("#histAlertsMarkAll");
    if (markAll) markAll.addEventListener("click", function () {
      state.alerts.forEach(function (a) {
        var k = alertKey(a);
        if (state.readKeys.indexOf(k) === -1) state.readKeys.push(k);
      });
      saveReadAlerts(state.readKeys);
      renderAlerts();
    });
    var form = root.querySelector("#histGoalForm");
    if (form) form.addEventListener("submit", function (ev) {
      ev.preventDefault();
      var typeEl = root.querySelector("#histGoalType");
      var targetEl = root.querySelector("#histGoalTarget");
      var target = targetEl ? Math.floor(Number(targetEl.value)) : NaN;
      if (!typeEl || !(target > 0)) return;
      state.goals.push({
        id: "g" + Date.now().toString(36) + Math.floor(Math.random() * 1e6).toString(36),
        type: typeEl.value, target: target
      });
      saveGoals(state.goals);
      if (targetEl) targetEl.value = "";
      renderGoals(); renderAlerts();
    });
    function doExport(asPdf) {
      var exportState = q("#histExportState");
      var days = state.exportPeriod === "month" ? 30 : 7;
      var rep = computeReport(state.rows || [], days, getPostsSafe());
      var built = buildExportRows(rep, state.rows || [], getPostsSafe());
      if (!built.ok) {
        if (exportState) showState(exportState, "history.exportNeed", true);
        return;
      }
      if (exportState) showState(exportState, "history.exportDone");
      if (asPdf) {
        var html = "<!DOCTYPE html><html><head><meta charset=\"utf-8\"><title>Next Viral report</title></head><body>"
          + "<h1>Next Viral — " + rep.from + " to " + rep.to + "</h1>"
          + "<p>Followers: " + (rep.followers === null ? "—" : rep.followers)
          + " · Change: " + (rep.change === null ? "—" : rep.change)
          + " · Views: " + (rep.views === null ? "—" : rep.views)
          + " · Reach: " + (rep.reach === null ? "—" : rep.reach)
          + " · Engagement: " + (rep.engagement === null ? "—" : rep.engagement) + "</p>"
          + "<pre>" + built.text.replace(/&/g, "&amp;").replace(/</g, "&lt;") + "</pre>"
          + "</body></html>";
        var w = window.open("", "_blank");
        if (w) { w.document.write(html); w.document.close(); w.focus(); w.print(); }
      } else {
        downloadFile("next-viral-report-" + state.exportPeriod + "-" + rep.to + ".csv", built.text);
      }
    }
    var csvBtn = root.querySelector("#histExportCsv");
    if (csvBtn) csvBtn.addEventListener("click", function () { doExport(false); });
    var pdfBtn = root.querySelector("#histExportPdf");
    if (pdfBtn) pdfBtn.addEventListener("click", function () { doExport(true); });
    /* Language switch: app.js applyLang() re-applies [data-i18n]; re-render
       dynamic text when <html lang> changes (fallback if the integrator
       does not call refreshHistory() from applyLang). */
    if (typeof MutationObserver === "function") {
      var obs = new MutationObserver(function () { renderAll(); });
      obs.observe(document.documentElement, { attributes: true, attributeFilter: ["lang"] });
    }
    renderAll();
    return refreshHistory();
  }

  window.mountHistory = mountHistory;
  window.refreshHistory = refreshHistory;
  window.NVHistory = {
    computeGrowth: computeGrowth,
    computeReport: computeReport,
    computeChurn: computeChurn,
    computeFrequency: computeFrequency,
    computeAttribution: computeAttribution,
    buildDigest: buildDigest,
    goalProgress: goalProgress,
    goalCurrent: goalCurrent,
    evaluateFollowerDrop: evaluateFollowerDrop,
    evaluateSpike: evaluateSpike,
    evaluateGoalAlerts: evaluateGoalAlerts,
    evaluateWatchlistAlerts: evaluateWatchlistAlerts,
    computeAlerts: computeAlerts,
    buildExportRows: buildExportRows,
    normalizeSnapshot: normalizeSnapshot,
    sortSnapshots: sortSnapshots,
    HISTORY_ENDPOINT: HISTORY_ENDPOINT
  };
})();

/* ==================================================================
   B9 integration — B6-automation (section.js, inlined verbatim; logic unchanged)
   ================================================================== */
/* B6 — Automation Safety panel (fragment).
   Loaded AFTER app.js. Uses the site's shared helpers ($, t, setText) when they
   exist; local fallbacks keep the panel working if it is previewed standalone.
   Mounted by the integrator: mountAutomation(document.getElementById("automationSection")).
   Also auto-mounts on DOMContentLoaded if #automationSection is already in the DOM.

   STATE — local UI state only (no backend yet):
     localStorage key "nv-automation" (same convention as "nv-lang" / "nv-theme").
     { autoReply, autoLike, mode, perMinuteCap, gapSeconds, selectedMediaIds }
     Defaults (A1 §3(6), A4 §6): everything OFF, mode "per_video",
     perMinuteCap 2 (clamped 1–8), gapSeconds 20 (clamped 10–120s).
     autoLike is ALWAYS forced OFF: no Worker endpoint exists for liking a
     comment (A3 §5.3 #8 — POST /api/comments/like does not exist), so its
     switch is disabled in the markup and any stored `true` is clamped to false.

   HONESTY RULES (never break):
     - Never show a "running / active" state. The comment queue (GET /api/comments,
       spec packet P-A1-02) is live now, but this panel still sends nothing by
       itself — replies are posted only from Comments after a person approves
       them. The status line says "Preference saved — nothing is
       running yet". Only "All automation is off" or that saved-preference line.
     - No bulk / unlimited run: cap and gap are hard-clamped; there is no
       "unlimited" option anywhere.
     - Auto DM: no control exists to turn it on. Ever.
     - No demo / hardcoded numbers or accounts: the chosen-video list starts
       empty and is filled only with real media ids via setSelectedVideos()
       (called by the Comments section, B3). No other account is
       shown or named anywhere in this panel.
     - No account-setting or content change happens from this panel.

   BACKEND CONNECTION POINTS (clearly marked):
     - GET  /api/comments            comment queue (P-A1-02) — LIVE in the Worker; the queue loads from it.
     - POST /api/comments/like       comment like (A3 §5.3 #8) — does not exist.
     - GET/POST /api/reply-rules     server-side storage for cap/gap/mode
                                      (A3 §5.5 #16) — does not exist.
     - POST /api/comments/reply      EXISTS — approved:true mandatory (A3 §3.10).
                                      15-minute draft-sync throttle is server-side
                                      (A4 §3.2) and applies once that lands.
   The remaining endpoints (like, reply-rules) are still missing — when
   any of them lands, wire it here. Never invent a "running" state. */
(function () {
  "use strict";

  var STORE_KEY = "nv-automation";

  var DEFAULTS = {
    autoReply: false,
    autoLike: false, // forced off — no like endpoint exists (A3 §5.3 #8)
    mode: "per_video", // "per_video" | "automatic" (automatic only if user picks it)
    perMinuteCap: 2, // hard range 1–8 (A4 §6)
    gapSeconds: 20, // hard range 10–120 s (A4 §6)
    selectedMediaIds: [] // real media ids only, via setSelectedVideos(); never demo
  };

  var CAP = { min: 1, max: 8, def: 2 };
  var GAP = { min: 10, max: 120, def: 20 };

  var root = null;
  var state = null;
  var wired = false;

  /* ---------- shared helpers from app.js (with local fallbacks) ---------- */
  function $(id) {
    if (typeof window.$ === "function") return window.$(id);
    return document.getElementById(id);
  }
  function t(key, vars) {
    if (typeof window.t === "function") return window.t(key, vars);
    return key;
  }
  function setText(node, text) {
    if (typeof window.setText === "function") return window.setText(node, text);
    if (node) node.textContent = text;
  }
  function q(sel, scope) {
    return (scope || document).querySelector(sel);
  }
  function qa(sel, scope) {
    return Array.prototype.slice.call((scope || document).querySelectorAll(sel));
  }

  /* ---------- state ---------- */
  function clampInt(value, range) {
    var n = parseInt(value, 10);
    if (isNaN(n)) return range.def;
    if (n < range.min) return range.min;
    if (n > range.max) return range.max;
    return n;
  }

  function normalize(raw) {
    var s = {
      autoReply: !!(raw && raw.autoReply === true),
      autoLike: false, // always forced off — no like endpoint (A3 §5.3 #8)
      mode: raw && raw.mode === "automatic" ? "automatic" : "per_video",
      perMinuteCap: clampInt(raw && raw.perMinuteCap, CAP),
      gapSeconds: clampInt(raw && raw.gapSeconds, GAP),
      selectedMediaIds: []
    };
    if (raw && Array.isArray(raw.selectedMediaIds)) {
      s.selectedMediaIds = raw.selectedMediaIds.filter(function (id) {
        return typeof id === "string" && id.length > 0;
      });
    }
    return s;
  }

  function loadState() {
    try {
      var raw = window.localStorage.getItem(STORE_KEY);
      return normalize(raw ? JSON.parse(raw) : null);
    } catch (e) {
      return normalize(null);
    }
  }

  function saveState() {
    try {
      window.localStorage.setItem(STORE_KEY, JSON.stringify(state));
    } catch (e) { /* storage unavailable — panel still works in-memory */ }
  }


  /* ---------- render ---------- */
  function renderAutomation() {
    if (!root || !state) return;
    var replyToggle = q('[data-automation-toggle="autoReply"]', root);
    var likeToggle = q('[data-automation-toggle="autoLike"]', root);
    var capInput = q("#automationCapInput", root);
    var gapInput = q("#automationGapInput", root);
    var modeWarn = q("#automationModeWarn", root);
    var statusEl = q("#automationStatus", root);
    var listEl = q("#automationVideoList", root);
    var emptyEl = q("#automationVideosEmpty", root);
    var countEl = q("#automationVideosCount", root);

    if (replyToggle) {
      replyToggle.checked = state.autoReply;
      var replyLabel = replyToggle.closest(".automation-switch");
      var replyText = replyLabel && q(".automation-switch-label", replyLabel);
      setText(replyText, t(state.autoReply ? "automation.switch.on" : "automation.switch.off"));
      replyToggle.setAttribute("aria-checked", String(state.autoReply));
    }
    if (likeToggle) {
      // Disabled in markup; always off — no like endpoint exists.
      likeToggle.checked = false;
      likeToggle.disabled = true;
      var likeLabel = likeToggle.closest(".automation-switch");
      var likeText = likeLabel && q(".automation-switch-label", likeLabel);
      setText(likeText, t("automation.switch.off"));
    }

    qa('input[name="automationMode"]', root).forEach(function (radio) {
      radio.checked = radio.value === state.mode;
    });
    if (modeWarn) modeWarn.hidden = state.mode !== "automatic";

    if (capInput && document.activeElement !== capInput) capInput.value = String(state.perMinuteCap);
    if (gapInput && document.activeElement !== gapInput) gapInput.value = String(state.gapSeconds);

    // Chosen videos (per-video scope) — empty unless B3 supplied real ids.
    if (listEl && emptyEl && countEl) {
      var ids = state.selectedMediaIds;
      emptyEl.hidden = ids.length > 0;
      listEl.hidden = ids.length === 0;
      countEl.hidden = ids.length === 0;
      if (ids.length > 0) {
        listEl.innerHTML = "";
        ids.forEach(function (id) {
          var li = document.createElement("li");
          li.textContent = id;
          listEl.appendChild(li);
        });
        setText(countEl, t("automation.videos.count", { n: ids.length }));
      } else {
        listEl.innerHTML = "";
      }
    }

    // Status — NEVER "running". Either all off, or preference saved (not running).
    if (statusEl) {
      var anyOn = state.autoReply || state.autoLike;
      setText(
        statusEl,
        t(anyOn ? "automation.status.savedNotRunning" : "automation.status.allOff")
      );
      statusEl.classList.toggle("is-warn", anyOn);
    }

  }

  // Public render entry point (also re-applies language for dynamic strings).
  function render() {
    renderAutomation();
  }

  /* ---------- events ---------- */
  function onToggleChange(ev) {
    var input = ev.target;
    var key = input.getAttribute("data-automation-toggle");
    if (key === "autoLike") {
      // Belt and braces: the like switch is disabled, but never store `true`.
      state.autoLike = false;
      input.checked = false;
      renderAutomation();
      return;
    }
    if (key === "autoReply") {
      state.autoReply = !!input.checked;
      saveState();
      renderAutomation();
    }
  }

  function onModeChange(ev) {
    if (ev.target && ev.target.value) {
      state.mode = ev.target.value === "automatic" ? "automatic" : "per_video";
      saveState();
      renderAutomation();
    }
  }

  function onLimitChange(ev) {
    var input = ev.target;
    var clampedNote = q("#automationClampedNote", root);
    var before, after;
    if (input.id === "automationCapInput") {
      before = input.value;
      state.perMinuteCap = clampInt(input.value, CAP);
      after = String(state.perMinuteCap);
    } else if (input.id === "automationGapInput") {
      before = input.value;
      state.gapSeconds = clampInt(input.value, GAP);
      after = String(state.gapSeconds);
    } else {
      return;
    }
    input.value = after;
    if (clampedNote) clampedNote.hidden = String(before) === after;
    saveState();
    renderAutomation();
  }

  function onReset() {
    state = normalize(null);
    saveState();
    renderAutomation();
  }

  function wireEvents() {
    if (wired || !root) return;
    wired = true;
    qa('[data-automation-toggle]', root).forEach(function (input) {
      input.addEventListener("change", onToggleChange);
    });
    qa('input[name="automationMode"]', root).forEach(function (radio) {
      radio.addEventListener("change", onModeChange);
    });
    ["automationCapInput", "automationGapInput"].forEach(function (id) {
      var input = q("#" + id, root);
      if (input) input.addEventListener("change", onLimitChange);
    });
    var resetBtn = q("#automationResetBtn", root);
    if (resetBtn) resetBtn.addEventListener("click", onReset);
  }

  /* ---------- public API ---------- */
  function mountAutomation(rootEl) {
    root = rootEl || document.getElementById("automationSection");
    if (!root) return false;
    state = loadState();
    wireEvents();
    renderAutomation();
    // Static labels use data-i18n; if the site's applyLang() exists, let it
    // translate them now (it also re-runs on language switch).
    if (typeof window.applyLang === "function") {
      try { window.applyLang(); } catch (e) { /* keep panel as rendered */ }
    }
    renderAutomation(); // re-apply dynamic strings after applyLang
    // Language switch re-runs applyLang() (app.js owns it; this fragment may
    // not edit app.js), which would leave this panel's dynamic strings in the
    // old language. Re-render whenever <html lang> changes.
    if (typeof MutationObserver === "function" && !mountAutomation._langObserved) {
      mountAutomation._langObserved = true;
      var observer = new MutationObserver(function (mutations) {
        for (var i = 0; i < mutations.length; i++) {
          if (mutations[i].attributeName === "lang") { renderAutomation(); break; }
        }
      });
      observer.observe(document.documentElement, { attributes: true, attributeFilter: ["lang"] });
    }
    return true;
  }

  function refreshAutomation() {
    if (!root) return false;
    state = loadState();
    renderAutomation();
    return true;
  }

  // Called by the Comments section (B3) with real media ids the user picked.
  // Accepts only non-empty string ids; anything else is ignored (no demo data).
  function setSelectedVideos(ids) {
    if (!state) state = loadState();
    state.selectedMediaIds = Array.isArray(ids)
      ? ids.filter(function (id) { return typeof id === "string" && id.length > 0; })
      : [];
    saveState();
    renderAutomation();
  }

  function getAutomationState() {
    if (!state) state = loadState();
    return {
      autoReply: state.autoReply,
      autoLike: state.autoLike,
      mode: state.mode,
      perMinuteCap: state.perMinuteCap,
      gapSeconds: state.gapSeconds,
      selectedMediaIds: state.selectedMediaIds.slice()
    };
  }

  window.AutomationSafety = {
    mountAutomation: mountAutomation,
    refreshAutomation: refreshAutomation,
    render: render,
    getState: getAutomationState,
    setSelectedVideos: setSelectedVideos
  };
  // Also expose the two mount functions as plain globals, matching the task spec.
  window.mountAutomation = mountAutomation;
  window.refreshAutomation = refreshAutomation;

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", function () {
      if (document.getElementById("automationSection")) mountAutomation();
    });
  } else if (document.getElementById("automationSection")) {
    mountAutomation();
  }
})();

/* ==================================================================
   B9 integration — B7-muse (section.js, inlined verbatim; logic unchanged)
   ================================================================== */
/* B7 — Muse Management (Settings) — fragment logic.
   FRAGMENT ONLY: this file never edits index.html / app.js / styles.css.
   It uses app.js's shared helpers (t, fetchJson, setText) when they
   exist and degrades honestly when they do not.

   Public API (also attached to window for the integrator):
     mountMuse(rootEl) — wire the section.html markup inside rootEl
                          (or #museSection when rootEl is omitted).
                          Idempotent; returns true when wired.
     refreshMuse()     — probe the backend status and re-render.
     renderMuse()      — re-render the section from current state
                          (call it from app.js applyLang()'s dynamic
                          section so a language switch refreshes the
                          status / notice lines).

   INTEGRATION POINTS — backend (W4, spec packet P-A1-09):
     GET   /api/muse/status    -> { ok, enabled, has_key,
                                    key_sha256, key_created_at }
     POST  /api/muse/keys      -> { ok, key, key_sha256, created_at }
                                  (key shown ONCE, never stored)
     POST  /api/muse/keys/rotate -> same shape as create; old key dies
     POST  /api/muse/keys/revoke -> { ok, revoked: true }
     PATCH /api/muse/settings  -> { enabled: true|false }
   NONE of these endpoints exists yet (A3: Worker has no /api/muse/*
   route — an unknown route answers 404 not_found). Every call below
   treats 404 as "Not yet available" and shows it honestly; no fake
   key, no fake hash, no fake status is ever rendered.

   SECURITY RULES (user, 2026-11-26 15:02 IST):
   - The key VALUE lives only in one JS variable + one DOM text node
     while the once-box is open. It is cleared on dismiss, on every
     refreshMuse(), and on pagehide. It is NEVER written to
     localStorage, logs, chat, or any file. Only the SHA-256
     fingerprint (returned by the backend) is ever displayed.
   - Default OFF. The switch cannot turn ON while the backend is
     unavailable — it stays OFF and explains why.
   - No Instagram token, password, OTP or secret is ever read, shown
     or sent by this fragment. */

(function () {
  "use strict";

  /* --- Planned backend routes (W4). See header. --- */
  var STATUS_PATH = "/api/muse/status";
  var KEYS_PATH = "/api/muse/keys";
  var ROTATE_PATH = "/api/muse/keys/rotate";
  var REVOKE_PATH = "/api/muse/keys/revoke";
  var SETTINGS_PATH = "/api/muse/settings";

  /* --- Shared helpers from app.js (fall back honestly) --- */
  function museT(key, vars) {
    if (typeof window.t === "function") return window.t(key, vars);
    var s = FALLBACK_EN[key] || key;
    if (vars) {
      for (var k in vars) {
        if (Object.prototype.hasOwnProperty.call(vars, k)) {
          s = s.replace("{" + k + "}", String(vars[k]));
        }
      }
    }
    return s;
  }

  /* Minimal EN fallback for the dynamic strings only. Static text
     comes from data-i18n via app.js applyLang(); the English text in
     section.html is the no-JS fallback. Full EN+BN live in i18n.json. */
  var FALLBACK_EN = {
    "muse.status.checking": "Checking…",
    "muse.status.off": "Off",
    "muse.status.on": "On",
    "muse.status.unavailable": "Not yet available",
    "muse.status.notLoggedIn": "Log in to Instagram first",
    "muse.keyNone": "No key yet",
    "muse.keyActive": "Active key",
    "muse.keyRevokeConfirm": "Tap again to confirm revoke",
    "muse.keyRevoke": "Revoke key",
    "muse.keyCopy": "Copy key",
    "muse.keyCopied": "Copied",
    "muse.notAvailableDetail": "The backend for Muse access (/api/muse/*) is not built yet. Key creation, revoke, rotate and status will work once the backend team ships it. Nothing here is faked.",
    "muse.notLoggedInDetail": "Log in to Instagram first — Muse access is tied to your own connected account.",
    "muse.toggleUnavailable": "Muse access can't be switched on yet — the backend (/api/muse/*) is not available.",
    "muse.lastChecked": "Last checked: {date}"
  };

  function museSetText(node, text) {
    if (typeof window.setText === "function") window.setText(node, text);
    else if (node) node.textContent = text;
  }

  /* fetchJson from app.js (30s timeout, credentials: include). Without
     it there is no known API base, so the probe reports "unavailable"
     instead of guessing a URL. */
  function museFetch(path, opts) {
    if (typeof window.fetchJson === "function") return window.fetchJson(path, opts);
    return Promise.resolve({ res: { ok: false, status: 0 }, data: {} });
  }

  /* --- State. The one-time key value is kept ONLY here + in the DOM
         while its box is open; clearOnceKey() wipes both. --- */
  var state = {
    backend: "checking", /* checking | available | unavailable */
    reason: null,        /* not_found | not_logged_in | network | null */
    enabled: false,      /* default OFF — never flipped on speculatively */
    hasKey: false,
    keyHash: null,
    keyCreatedAt: null,
    notice: null,        /* i18n key of the current notice, or null */
    lastCheckedAt: null
  };
  var onceKey = null; /* the raw key value — memory + DOM only, never stored */
  var root = null;
  var revokeArmed = false;

  function $(id) {
    return root ? root.querySelector("#" + id) : document.getElementById(id);
  }

  function clearOnceKey() {
    onceKey = null;
    var box = $("museOnceBox");
    var keyEl = $("museOnceKey");
    if (keyEl) keyEl.textContent = "";
    if (box) box.hidden = true;
    var copyBtn = $("museCopyBtn");
    if (copyBtn) museSetText(copyBtn, museT("muse.keyCopy"));
  }

  function showOnceKey(value) {
    onceKey = value;
    var box = $("museOnceBox");
    var keyEl = $("museOnceKey");
    if (!box || !keyEl) return;
    keyEl.textContent = value;
    box.hidden = false;
    box.scrollIntoView({ block: "nearest" });
  }

  /* --- Rendering: textContent only, never innerHTML. --- */
  function renderMuse() {
    if (!root) return;
    var pill = $("museStatusPill");
    var statusText = $("museStatusText");
    if (pill) {
      pill.classList.remove("is-connected", "is-checking");
      if (state.backend === "available" && state.enabled) pill.classList.add("is-connected");
      else if (state.backend === "checking") pill.classList.add("is-checking");
    }
    if (statusText) {
      var label;
      if (state.backend === "checking") label = museT("muse.status.checking");
      else if (state.backend === "available") label = museT(state.enabled ? "muse.status.on" : "muse.status.off");
      else if (state.reason === "not_logged_in") label = museT("muse.status.notLoggedIn");
      else label = museT("muse.status.unavailable");
      museSetText(statusText, label);
    }

    var notice = $("museNotice");
    var noticeText = $("museNoticeText");
    if (notice) {
      if (state.notice) {
        notice.hidden = false;
        if (noticeText) museSetText(noticeText, museT(state.notice));
      } else {
        notice.hidden = true;
        if (noticeText) noticeText.textContent = "";
      }
    }

    var sw = $("museEnableSwitch");
    if (sw) {
      sw.setAttribute("aria-checked", state.enabled ? "true" : "false");
      sw.classList.toggle("is-on", state.enabled);
    }

    museSetText($("museKeyStatus"), state.hasKey ? museT("muse.keyActive") : museT("muse.keyNone"));
    museSetText($("museKeyHash"), state.keyHash || "—");
    var createdWrap = $("museKeyCreatedWrap");
    if (createdWrap) {
      createdWrap.hidden = !state.keyCreatedAt;
      if (state.keyCreatedAt) {
        museSetText($("museKeyCreated"), new Date(state.keyCreatedAt).toLocaleString(
          (typeof window !== "undefined" && document.documentElement.lang === "bn") ? "bn-IN" : "en-IN"
        ));
      }
    }

    var createBtn = $("museCreateBtn");
    if (createBtn) createBtn.disabled = state.hasKey;
    var rotateBtn = $("museRotateBtn");
    if (rotateBtn) rotateBtn.disabled = !state.hasKey;
    var revokeBtn = $("museRevokeBtn");
    if (revokeBtn) {
      revokeBtn.disabled = !state.hasKey;
      if (!revokeArmed) museSetText(revokeBtn, museT("muse.keyRevoke"));
    }

    var checked = $("museLastChecked");
    if (checked) {
      if (state.lastCheckedAt) {
        checked.hidden = false;
        museSetText(checked, museT("muse.lastChecked", {
          date: state.lastCheckedAt.toLocaleString(
            document.documentElement.lang === "bn" ? "bn-IN" : "en-IN"
          )
        }));
      } else {
        checked.hidden = true;
      }
    }
  }

  /* --- Backend probe. 404 (unknown route) = not yet available. --- */
  function refreshMuse() {
    if (!root) return Promise.resolve(false);
    clearOnceKey();
    revokeArmed = false;
    state.backend = "checking";
    state.reason = null;
    state.notice = null;
    renderMuse();
    return museFetch(STATUS_PATH).then(function (out) {
      var res = out.res || {};
      var data = out.data || {};
      state.lastCheckedAt = new Date();
      if (res.ok && data && data.ok) {
        state.backend = "available";
        state.reason = null;
        state.notice = null;
        state.enabled = !!data.enabled;
        state.hasKey = !!data.has_key;
        state.keyHash = data.key_sha256 || null;
        state.keyCreatedAt = data.key_created_at || null;
      } else if (res.status === 401) {
        state.backend = "unavailable";
        state.reason = "not_logged_in";
        state.notice = "muse.notLoggedInDetail";
        state.enabled = false;
      } else {
        /* 404 not_found (route does not exist yet), 0 (no fetch
           helper / network), or any other failure: the backend
           simply is not there. Never invent a status. */
        state.backend = "unavailable";
        state.reason = res.status === 404 ? "not_found" : "network";
        state.notice = "muse.notAvailableDetail";
        state.enabled = false;
      }
      renderMuse();
      return state.backend === "available";
    }).catch(function () {
      state.backend = "unavailable";
      state.reason = "network";
      state.notice = "muse.notAvailableDetail";
      state.enabled = false;
      state.lastCheckedAt = new Date();
      renderMuse();
      return false;
    });
  }

  /* --- Actions. Each calls the real planned endpoint; a 404 answers
         with the honest "Not yet available" notice. No fake result. --- */
  function onToggle() {
    if (state.backend !== "available") {
      /* Cannot persist or enforce ON without the backend — stay OFF. */
      state.enabled = false;
      state.notice = "muse.toggleUnavailable";
      renderMuse();
      return;
    }
    var desired = !state.enabled;
    museFetch(SETTINGS_PATH, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ enabled: desired })
    }).then(function (out) {
      if (out.res && out.res.ok && out.data && out.data.ok) {
        state.enabled = !!out.data.enabled;
        state.notice = null;
      } else {
        state.enabled = false;
        state.backend = "unavailable";
        state.reason = "not_found";
        state.notice = "muse.notAvailableDetail";
      }
      renderMuse();
    }).catch(function () {
      state.enabled = false;
      renderMuse();
    });
  }

  function onCreateOrRotate(isRotate) {
    museFetch(isRotate ? ROTATE_PATH : KEYS_PATH, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: "{}"
    }).then(function (out) {
      var res = out.res || {};
      var data = out.data || {};
      if (res.ok && data && data.ok && typeof data.key === "string" && data.key) {
        /* Real key, shown ONCE. Only the fingerprint is kept. */
        state.hasKey = true;
        state.keyHash = data.key_sha256 || null;
        state.keyCreatedAt = data.key_created_at || null;
        state.notice = null;
        renderMuse();
        showOnceKey(data.key);
      } else if (res.status === 401) {
        state.reason = "not_logged_in";
        state.notice = "muse.notLoggedInDetail";
        renderMuse();
      } else {
        state.backend = "unavailable";
        state.reason = "not_found";
        state.notice = "muse.notAvailableDetail";
        renderMuse();
      }
    }).catch(function () {
      state.notice = "muse.notAvailableDetail";
      renderMuse();
    });
  }

  function onRevoke() {
    if (!state.hasKey) return;
    if (!revokeArmed) {
      /* Two-step confirm — no window.confirm, no accidental revoke. */
      revokeArmed = true;
      var btn = $("museRevokeBtn");
      if (btn) museSetText(btn, museT("muse.keyRevokeConfirm"));
      return;
    }
    revokeArmed = false;
    museFetch(REVOKE_PATH, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: "{}"
    }).then(function (out) {
      var res = out.res || {};
      var data = out.data || {};
      if (res.ok && data && data.ok) {
        clearOnceKey();
        state.hasKey = false;
        state.keyHash = null;
        state.keyCreatedAt = null;
        state.notice = null;
      } else if (res.status === 401) {
        state.reason = "not_logged_in";
        state.notice = "muse.notLoggedInDetail";
      } else {
        state.backend = "unavailable";
        state.reason = "not_found";
        state.notice = "muse.notAvailableDetail";
      }
      renderMuse();
    }).catch(function () {
      state.notice = "muse.notAvailableDetail";
      renderMuse();
    });
  }

  function onCopy() {
    if (!onceKey) return;
    var done = function () {
      var btn = $("museCopyBtn");
      if (btn) museSetText(btn, museT("muse.keyCopied"));
    };
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(onceKey).then(done, function () { /* keep the key visible; user can select it */ });
    }
    /* No fallback that writes the key anywhere else. */
  }

  function wire(id, event, handler) {
    var el = $(id);
    if (el && !el.dataset.wired) {
      el.dataset.wired = "1";
      el.addEventListener(event, handler);
    }
  }

  function mountMuse(rootEl) {
    root = rootEl || document.getElementById("museSection");
    if (!root || root.dataset.museWired) return !!root;
    root.dataset.museWired = "1";
    wire("museEnableSwitch", "click", onToggle);
    wire("museCreateBtn", "click", function () { onCreateOrRotate(false); });
    wire("museRotateBtn", "click", function () { onCreateOrRotate(true); });
    wire("museRevokeBtn", "click", onRevoke);
    wire("museCopyBtn", "click", onCopy);
    wire("museDismissBtn", "click", clearOnceKey);
    wire("museCheckBtn", "click", function () { refreshMuse(); });
    /* The once-shown key must not survive the page being hidden. */
    window.addEventListener("pagehide", clearOnceKey);
    renderMuse();
    refreshMuse();
    return true;
  }

  window.mountMuse = mountMuse;
  window.refreshMuse = refreshMuse;
  window.renderMuse = renderMuse;
})();

/* ==================================================================
   B9 integration — B8-livescan (section.js, inlined verbatim; logic unchanged)
   ================================================================== */
/* B8 — Live Scan (fragment).
   Mounted by the integrator inside #view-dashboard; never edits
   index.html / app.js / styles.css.
   Rules (A4 §7 + ADDENDUM 15:04, Space P12/v29):
   - 5-minute session (300 s), poll every 5 s, max 60 ticks,
     1 session per rolling hour, 15-minute (900 s) cooldown after a
     Graph 429, session ends after 3 consecutive failed ticks
     (offline). Start gates in order: not_connected -> token_expired
     -> live_already_active -> cooldown -> hourly_limit.
   - Each tick is one shared light sync over the Worker API only:
     /api/profile + /api/media every tick, /api/insights only every
     12th tick; per-video insights refresh on the same 12-tick
     cadence (max 5 videos, PV-pervideo).
   - End reasons: timeout / manual / rate_limited / offline /
     token_expired. After a session ends the section returns to the
     normal view and keeps showing the last values with their age —
     never as if they were fresh.
   - Real data only. A missing number is "—", never 0, never an
     invented live number. Per-video views/reach come from
     /api/insights?media_id= (D1 cache, else one live Graph call);
     shown when available for a video, "—" otherwise (PV-pervideo).
   - Shared helpers come from app.js (fetchJson, t, fmt) when
     present; local fallbacks exist only so the fragment can render
     standalone. Background refresh (30 min) is NOT here — B1 owns
     it; only its config value is noted.
   - HONEST LIMIT: the deployed Worker has NO live-scan endpoint
     (no getlivestatus, no server session store). So the hourly
     limit, the cooldown and the countdown are enforced locally in
     this browser (localStorage) only, and the countdown runs on the
     local clock — the A4 "server remaining seconds is the truth"
     rule cannot apply until the Worker gains a live-scan endpoint.
     That server-side part is "Not yet available" (see section.html
     livescan.serverNote). */

(function () {
  "use strict";

  /* ---------------- Config (A4 §7 — hard limits) ---------------- */
  var POLL_SECONDS = 5;
  var SESSION_SECONDS = 300; /* 5 minutes */
  var MAX_TICKS = 60;
  var HOURLY_SESSION_LIMIT = 1;
  var COOLDOWN_SECONDS = 900; /* 15 minutes after a Graph 429 */
  var INSIGHTS_EVERY_TICKS = 12;
  var OFFLINE_AFTER_FAILURES = 3;
  /* Background refresh interval (30 min) — owned by B1, not used here. */
  var BACKGROUND_MINUTES = 30;

  var LS_SESSIONS = "nv-livescan-sessions"; /* [startEpochMs...] */
  var LS_COOLDOWN_UNTIL = "nv-livescan-cooldown-until"; /* epoch ms */
  var LS_ACTIVE = "nv-livescan-active"; /* {sessionId,startedAt,endsAt,tickCount} */
  var LS_LAST_END = "nv-livescan-last-end"; /* {reason, at} */
  var MEDIA_LIMIT = 25; /* /api/media default; Worker clamps 1–100 */
  var VIDEO_ROWS_MAX = 12;

  /* ---------------- Shared helpers (app.js) + fallbacks ---------------- */
  function hasFn(name) {
    return typeof window[name] === "function";
  }
  function apiFetch(path) {
    if (hasFn("fetchJson")) return window.fetchJson(path);
    return fetch("https://next-viral-api.next-viral.workers.dev" + path, { credentials: "include" })
      .then(function (res) {
        return res.json().catch(function () { return {}; }).then(function (data) {
          return { res: res, data: data };
        });
      });
  }
  function fmtNum(n) {
    if (hasFn("fmt")) return window.fmt(n);
    return typeof n === "number" && isFinite(n) ? n.toLocaleString("en-US") : "—";
  }

  /* i18n: app.js t() once the integrator merges i18n.json into
     STRINGS; otherwise the embedded EN/BN fallback below (same keys
     as i18n.json). A missing key never renders as a raw key. */
  var FALLBACK = {
    en: {
      "livescan.title": "Live Scan",
      "livescan.intro": "Watch what's growing live for 5 minutes — per video and for the whole account. One session per hour.",
      "livescan.rules": "5-minute session · poll every 5 seconds (60 ticks) · 1 session per hour · 15-minute cooldown after a rate limit",
      "livescan.start": "Start Live Scan",
      "livescan.stop": "Stop scan",
      "livescan.statusIdle": "Idle",
      "livescan.statusLive": "Live",
      "livescan.statusCooldown": "Cooling down",
      "livescan.statusBlocked": "Not available",
      "livescan.accountTitle": "Whole account",
      "livescan.videosTitle": "Per video",
      "livescan.videosNote": "Likes and comments update live. Views and reach come from per-video insights (saved every 30 minutes) — shown when available for a video.",
      "livescan.videosEmpty": "No videos yet in this session. Videos appear here after the first tick.",
      "livescan.followers": "Followers",
      "livescan.following": "Following",
      "livescan.posts": "Posts",
      "livescan.views": "Views",
      "livescan.reach": "Reach",
      "livescan.profileViews": "Profile views",
      "livescan.likes": "Likes",
      "livescan.comments": "Comments",
      "livescan.shares": "Shares",
      "livescan.saves": "Saves",
      "livescan.videoLikes": "Likes",
      "livescan.videoComments": "Comments",
      "livescan.videoViews": "Views",
      "livescan.videoReach": "Reach",
      "livescan.sinceStart": "since start",
      "livescan.lastUpdated": "Last updated {time} IST",
      "livescan.neverUpdated": "Last updated —",
      "livescan.stale": "Not fresh — from {time} IST",
      "livescan.tick": "Tick {n} of 60",
      "livescan.countdown": "{m}:{ss} left",
      "livescan.gateNotConnected": "Connect Instagram to start a Live Scan.",
      "livescan.gateTokenExpired": "Your Instagram login has expired — please connect again, then start a scan.",
      "livescan.gateAlreadyActive": "A scan is already running — {m}:{ss} left.",
      "livescan.gateCooldown": "Rate limit reached. You can start again in {mm}:{ss}.",
      "livescan.gateHourlyLimit": "You've used this hour's scan. You can start again in {mm}:{ss}.",
      "livescan.endTimeout": "Last scan ended: time up (5 minutes).",
      "livescan.endManual": "Last scan ended: stopped by you.",
      "livescan.endRateLimited": "Last scan ended: rate limit from Instagram (15-minute cooldown).",
      "livescan.endOffline": "Last scan ended: connection lost (3 failed ticks in a row).",
      "livescan.endTokenExpired": "Last scan ended: your login expired during the scan.",
      "livescan.backgroundNote": "Background refresh (every 30 minutes) is separate — it keeps data fresh outside live sessions.",
      "livescan.serverNote": "Server-side session limits are not yet available — the Worker has no live-scan endpoint, so the 1-per-hour limit and cooldown are enforced in this browser only."
    },
    bn: {
      "livescan.title": "লাইভ স্ক্যান",
      "livescan.intro": "৫ মিনিট ধরে লাইভ দেখুন কী বাড়ছে — প্রতি ভিডিওতে ও পুরো অ্যাকাউন্টে। ঘণ্টায় ১টি সেশন।",
      "livescan.rules": "৫ মিনিটের সেশন · প্রতি ৫ সেকেন্ডে পোল (৬০ টিক) · ঘণ্টায় ১ সেশন · রেট লিমিটের পর ১৫ মিনিট কুলডাউন",
      "livescan.start": "লাইভ স্ক্যান শুরু করুন",
      "livescan.stop": "স্ক্যান থামান",
      "livescan.statusIdle": "বন্ধ আছে",
      "livescan.statusLive": "লাইভ",
      "livescan.statusCooldown": "কুলডাউন চলছে",
      "livescan.statusBlocked": "উপলভ্য নয়",
      "livescan.accountTitle": "পুরো অ্যাকাউন্ট",
      "livescan.videosTitle": "প্রতি ভিডিও",
      "livescan.videosNote": "লাইক ও কমেন্ট লাইভে বদলায়। ভিউ ও রিচ আসে প্রতি-ভিডিও ইনসাইট থেকে (প্রতি ৩০ মিনিটে সংরক্ষিত) — যে ভিডিওর জন্য আছে সেটাই দেখানো হয়।",
      "livescan.videosEmpty": "এই সেশনে এখনো কোনো ভিডিও আসেনি। প্রথম টিকের পর এখানে ভিডিও দেখা যাবে।",
      "livescan.followers": "ফলোয়ার",
      "livescan.following": "ফলোয়িং",
      "livescan.posts": "পোস্ট",
      "livescan.views": "ভিউ",
      "livescan.reach": "রিচ",
      "livescan.profileViews": "প্রোফাইল ভিউ",
      "livescan.likes": "লাইক",
      "livescan.comments": "কমেন্ট",
      "livescan.shares": "শেয়ার",
      "livescan.saves": "সেভ",
      "livescan.videoLikes": "লাইক",
      "livescan.videoComments": "কমেন্ট",
      "livescan.videoViews": "ভিউ",
      "livescan.videoReach": "রিচ",
      "livescan.sinceStart": "শুরু থেকে",
      "livescan.lastUpdated": "সর্বশেষ আপডেট {time} IST",
      "livescan.neverUpdated": "সর্বশেষ আপডেট —",
      "livescan.stale": "তাজা নয় — {time} IST-এর তথ্য",
      "livescan.tick": "{n}/৬০ টিক",
      "livescan.countdown": "{m}:{ss} বাকি",
      "livescan.gateNotConnected": "লাইভ স্ক্যান শুরু করতে Instagram সংযুক্ত করুন।",
      "livescan.gateTokenExpired": "আপনার Instagram লগইনের মেয়াদ শেষ — আবার সংযুক্ত করুন, তারপর স্ক্যান শুরু করুন।",
      "livescan.gateAlreadyActive": "একটি স্ক্যান ইতিমধ্যে চলছে — {m}:{ss} বাকি।",
      "livescan.gateCooldown": "রেট লিমিট পৌঁছে গেছে। {mm}:{ss} পর আবার শুরু করা যাবে।",
      "livescan.gateHourlyLimit": "এই ঘণ্টার স্ক্যানটি ব্যবহার হয়ে গেছে। {mm}:{ss} পর আবার শুরু করা যাবে।",
      "livescan.endTimeout": "সর্বশেষ স্ক্যান শেষ হয়েছে: সময় শেষ (৫ মিনিট)।",
      "livescan.endManual": "সর্বশেষ স্ক্যান শেষ হয়েছে: আপনি থামিয়েছেন।",
      "livescan.endRateLimited": "সর্বশেষ স্ক্যান শেষ হয়েছে: Instagram থেকে রেট লিমিট (১৫ মিনিট কুলডাউন)।",
      "livescan.endOffline": "সর্বশেষ স্ক্যান শেষ হয়েছে: সংযোগ বিচ্ছিন্ন (পরপর ৩টি টিক ব্যর্থ)।",
      "livescan.endTokenExpired": "সর্বশেষ স্ক্যান শেষ হয়েছে: স্ক্যান চলাকালীন লগইনের মেয়াদ শেষ।",
      "livescan.backgroundNote": "ব্যাকগ্রাউন্ড রিফ্রেশ (প্রতি ৩০ মিনিটে) আলাদা — লাইভ সেশনের বাইরেও তথ্য তাজা রাখে।",
      "livescan.serverNote": "সার্ভার-পক্ষের সেশন-সীমা এখনো উপলভ্য নয় — Worker-এ লাইভ-স্ক্যান এন্ডপয়েন্ট নেই, তাই ঘণ্টায় ১টির সীমা ও কুলডাউন শুধু এই ব্রাউজারেই কার্যকর হয়।"
    }
  };
  function langNow() {
    var l = document.documentElement.lang;
    return l === "bn" ? "bn" : "en";
  }
  function lt(key, vars) {
    var s = null;
    if (hasFn("t")) {
      var viaApp = window.t(key);
      if (viaApp && viaApp !== key) s = viaApp;
    }
    if (s === null) {
      var table = FALLBACK[langNow()] || FALLBACK.en;
      s = table[key] || FALLBACK.en[key] || key;
    }
    if (vars) {
      for (var k in vars) {
        if (Object.prototype.hasOwnProperty.call(vars, k)) {
          s = s.split("{" + k + "}").join(String(vars[k]));
        }
      }
    }
    return s;
  }

  /* ---------------- Small utils ---------------- */
  function pad2(n) { return (n < 10 ? "0" : "") + n; }
  function fmtCountdown(ms) { /* m:ss — A4 */
    var total = Math.max(0, Math.ceil(ms / 1000));
    return Math.floor(total / 60) + ":" + pad2(total % 60);
  }
  function fmtRetry(ms) { /* mm:ss — A4 */
    var total = Math.max(0, Math.ceil(ms / 1000));
    return pad2(Math.floor(total / 60)) + ":" + pad2(total % 60);
  }
  function fmtClockIST(epochMs) { /* HH:MM:SS IST, with seconds — A4 */
    try {
      return new Intl.DateTimeFormat("en-GB", {
        timeZone: "Asia/Kolkata", hour: "2-digit", minute: "2-digit",
        second: "2-digit", hour12: false
      }).format(new Date(epochMs));
    } catch (e) {
      return new Date(epochMs).toLocaleTimeString();
    }
  }
  function numOrNull(v) {
    return typeof v === "number" && isFinite(v) ? v : null;
  }
  function deltaText(base, cur) {
    if (base === null || base === undefined || cur === null || cur === undefined) return "—";
    var d = cur - base;
    if (d === 0) return "+0";
    return (d > 0 ? "+" : "−") + fmtNum(Math.abs(d));
  }
  function lsGet(key) {
    try {
      var raw = window.localStorage.getItem(key);
      return raw === null ? null : JSON.parse(raw);
    } catch (e) { return null; }
  }
  function lsSet(key, value) {
    try { window.localStorage.setItem(key, JSON.stringify(value)); } catch (e) { /* ignore */ }
  }
  function lsDel(key) {
    try { window.localStorage.removeItem(key); } catch (e) { /* ignore */ }
  }
  function newSessionId() {
    if (window.crypto && window.crypto.randomUUID) return window.crypto.randomUUID();
    return "ls-" + Date.now() + "-" + Math.random().toString(36).slice(2);
  }

  /* ---------------- State ---------------- */
  var root = null;
  var els = {};
  var state = {
    active: false,
    sessionId: null,
    startedAt: 0,
    endsAt: 0,
    tickCount: 0,
    consecutiveFailures: 0,
    ticking: false,
    baseline: null, /* {profile:{...}, media:{id:{likes,comments}}, insights:{...}} */
    latest: null, /* same shape as baseline */
    lastTickAt: 0,
    lastInsightsAt: 0,
    perVideo: {}, /* PV-pervideo: id -> {views, reach} | null */
    lastPerVideoAt: 0,
    lastEnd: null, /* {reason, at} */
    gateMessage: null /* transient gate text (e.g. not_connected) that
                         startGate() cannot derive — survives re-render */
  };
  var countdownTimer = null;
  var tickTimer = null;
  var idleTimer = null;

  function q(sel) { return root ? root.querySelector(sel) : null; }
  function collectEls() {
    els = {
      statusText: q("#liveScanStatusText"),
      statusPill: q("#liveScanStatusPill"),
      gate: q("#liveScanGate"),
      endReason: q("#liveScanEndReason"),
      startBtn: q("#liveScanStartBtn"),
      stopBtn: q("#liveScanStopBtn"),
      countdown: q("#liveScanCountdown"),
      tick: q("#liveScanTick"),
      videoList: q("#liveScanVideoList"),
      videosEmpty: q("#liveScanVideosEmpty"),
      lastUpdated: q("#liveScanLastUpdated"),
      stale: q("#liveScanStale")
    };
  }

  /* Account rows: [valueEl, deltaEl, key in profile/insights]. */
  var ACCOUNT_ROWS = [
    ["#liveScanFollowers", "#liveScanFollowersDelta", "followers_count", "profile"],
    ["#liveScanFollowing", "#liveScanFollowingDelta", "follows_count", "profile"],
    ["#liveScanPosts", "#liveScanPostsDelta", "media_count", "profile"],
    ["#liveScanViews", "#liveScanViewsDelta", "views", "insights"],
    ["#liveScanReach", "#liveScanReachDelta", "reach", "insights"],
    ["#liveScanProfileViews", "#liveScanProfileViewsDelta", "profile_views", "insights"],
    ["#liveScanLikes", "#liveScanLikesDelta", "likes", "insights"],
    ["#liveScanComments", "#liveScanCommentsDelta", "comments", "insights"],
    ["#liveScanShares", "#liveScanSharesDelta", "shares", "insights"],
    ["#liveScanSaves", "#liveScanSavesDelta", "saves", "insights"]
  ];

  /* ---------------- Gate state (local only — no Worker endpoint) ---------------- */
  function pruneSessions(now) {
    var list = lsGet(LS_SESSIONS) || [];
    var kept = list.filter(function (t) { return now - t < 3600 * 1000; });
    if (kept.length !== list.length) lsSet(LS_SESSIONS, kept);
    return kept;
  }
  function cooldownUntil() {
    var until = lsGet(LS_COOLDOWN_UNTIL);
    return typeof until === "number" ? until : 0;
  }
  /* Gates in A4 order. Returns null when starting is allowed, else
     {code, retryAfterMs}. */
  function startGate(now) {
    if (state.active) {
      return { code: "live_already_active", retryAfterMs: state.endsAt - now };
    }
    var cd = cooldownUntil();
    if (cd > now) return { code: "live_scan_cooldown", retryAfterMs: cd - now };
    var sessions = pruneSessions(now);
    if (sessions.length >= HOURLY_SESSION_LIMIT) {
      var oldest = Math.min.apply(null, sessions);
      return { code: "live_scan_hourly_limit", retryAfterMs: oldest + 3600 * 1000 - now };
    }
    return null;
  }
  function gateMessage(gate) {
    if (!gate) return null;
    if (gate.code === "live_already_active") {
      var parts = fmtCountdown(gate.retryAfterMs).split(":");
      return lt("livescan.gateAlreadyActive", { m: parts[0], ss: parts[1] });
    }
    var mmss = fmtRetry(gate.retryAfterMs).split(":");
    if (gate.code === "live_scan_cooldown") {
      return lt("livescan.gateCooldown", { mm: mmss[0], ss: mmss[1] });
    }
    if (gate.code === "live_scan_hourly_limit") {
      return lt("livescan.gateHourlyLimit", { mm: mmss[0], ss: mmss[1] });
    }
    return null;
  }

  /* ---------------- Insights parsing ---------------- */
  function latestInsightValue(data, name) {
    if (!data || !Array.isArray(data.insights)) return null;
    for (var i = 0; i < data.insights.length; i++) {
      var item = data.insights[i];
      if (item && item.name === name && Array.isArray(item.values) && item.values.length) {
        var last = item.values[item.values.length - 1];
        return numOrNull(last ? last.value : null);
      }
    }
    return null;
  }
  function parseInsights(data) {
    var names = ["views", "reach", "profile_views", "likes", "comments", "shares", "saves"];
    var out = {};
    for (var i = 0; i < names.length; i++) out[names[i]] = latestInsightValue(data, names[i]);
    return out;
  }

  /* ---------------- Tick ---------------- */
  function isRateLimited(res, data) {
    if (res && res.status === 429) return true;
    /* The Worker maps Graph errors to 502 graph_api_error, so a Graph
       429 can surface as 502 — treat it as rate-limited only when the
       payload actually names a 429 / rate limit, never by guessing. */
    if (res && res.status === 502 && data) {
      var hay = JSON.stringify(data).toLowerCase();
      return hay.indexOf("429") !== -1 || hay.indexOf("rate limit") !== -1;
    }
    return false;
  }

  /* PV-pervideo: per-video views/reach from the per-media insights
     endpoint (D1 cache when the 30-min sync saved rows, else one live
     Graph call per video). Best-effort only — a failure never fails
     the tick and never ends the session. At most 5 videos (newest
     first), at most once per insights cadence (60 s). */
  var PER_VIDEO_MAX = 5;
  function perVideoTotals(data) {
    if (!data || !Array.isArray(data.insights)) return null;
    var byName = {};
    data.insights.forEach(function (it) {
      if (it && it.name && Array.isArray(it.values) && it.values.length) {
        var v = it.values[0].value;
        if (typeof v === "number") byName[it.name] = v;
      }
    });
    if (typeof byName.views !== "number" && typeof byName.reach !== "number") return null;
    return { views: byName.views, reach: byName.reach };
  }
  function refreshPerVideo() {
    if (!state.active || !state.latest) return;
    var ids = [];
    for (var id in state.latest.media) {
      if (Object.prototype.hasOwnProperty.call(state.latest.media, id)) ids.push(id);
    }
    ids.sort(function (a, b) {
      return String((state.latest.media[b] || {}).timestamp || "").localeCompare(String((state.latest.media[a] || {}).timestamp || ""));
    });
    ids = ids.slice(0, PER_VIDEO_MAX);
    if (!ids.length) return;
    state.lastPerVideoAt = Date.now();
    ids.forEach(function (id) {
      apiFetch("/api/insights?media_id=" + encodeURIComponent(id) +
        "&metric=views,reach,likes,comments,shares,saves,total_interactions&period=lifetime")
        .then(function (r) {
          if (!state.active) return;
          var t = (r && r.res && r.res.ok) ? perVideoTotals(r.data) : null;
          if (t) { state.perVideo[id] = t; renderVideos(); }
          else if (!(id in state.perVideo)) { state.perVideo[id] = null; renderVideos(); }
        })
        .catch(function () {
          if (state.active && !(id in state.perVideo)) { state.perVideo[id] = null; renderVideos(); }
        });
    });
  }

  function runTick() {
    if (!state.active || state.ticking) return;
    if (Date.now() >= state.endsAt || state.tickCount >= MAX_TICKS) {
      endSession("timeout");
      return;
    }
    state.ticking = true;
    state.tickCount += 1;
    var tickNo = state.tickCount;
    var wantInsights = tickNo % INSIGHTS_EVERY_TICKS === 0;

    var calls = [
      apiFetch("/api/profile"),
      apiFetch("/api/media?limit=" + MEDIA_LIMIT)
    ];
    if (wantInsights) {
      calls.push(apiFetch(
        "/api/insights?metric=views,reach,profile_views,likes,comments,shares,saves" +
        "&period=day&metric_type=total_value"
      ));
    }

    Promise.all(calls.map(function (p) {
      return p.then(
        function (r) { return { ok: true, res: r.res, data: r.data }; },
        function (e) { return { ok: false, error: e }; }
      );
    })).then(function (results) {
      state.ticking = false;
      if (!state.active) return; /* stopped while the tick was in flight */
      var prof = results[0];
      var med = results[1];
      var ins = wantInsights ? results[2] : null;

      /* 401 anywhere in the tick: the login expired mid-scan. */
      var any401 = results.some(function (r) { return r.ok && r.res && r.res.status === 401; });
      if (any401) { endSession("token_expired"); return; }

      /* 429 anywhere in the tick: stop at once, 15-minute cooldown. */
      var any429 = results.some(function (r) {
        return r.ok && isRateLimited(r.res, r.data);
      });
      if (any429) { endSession("rate_limited"); return; }

      /* A failed tick (network / 502 / non-OK): count it. Three in a
         row ends the session as offline — partial data is never
         shown as if it were a full tick. */
      var failed = results.some(function (r) { return !r.ok || !r.res || !r.res.ok; });
      if (failed) {
        state.consecutiveFailures += 1;
        if (state.consecutiveFailures >= OFFLINE_AFTER_FAILURES) {
          endSession("offline");
        } else {
          render(); /* keep last good values; the stale line ages them */
        }
        return;
      }

      state.consecutiveFailures = 0;
      var profile = (prof.data && (prof.data.profile || prof.data)) || {};
      var media = Array.isArray(med.data && med.data.media) ? med.data.media : [];
      var snap = {
        profile: {
          followers_count: numOrNull(profile.followers_count),
          follows_count: numOrNull(profile.follows_count),
          media_count: numOrNull(profile.media_count)
        },
        media: {},
        insights: state.latest ? state.latest.insights : {}
      };
      for (var i = 0; i < media.length; i++) {
        var m = media[i];
        if (!m || !m.id) continue;
        snap.media[m.id] = {
          likes: numOrNull(m.like_count),
          comments: numOrNull(m.comments_count),
          caption: typeof m.caption === "string" ? m.caption : "",
          thumbnail: m.r2_thumbnail_url || m.thumbnail_url || m.media_url || "",
          permalink: m.permalink || "",
          timestamp: m.timestamp || ""
        };
      }
      if (ins && ins.data) {
        snap.insights = parseInsights(ins.data);
        state.lastInsightsAt = Date.now();
      }
      if (!state.baseline) state.baseline = snap;
      state.latest = snap;
      state.lastTickAt = Date.now();
      render();
      /* PV-pervideo: per-video views/reach on the insights cadence
         (every 12th tick) and once when videos first appear.
         Best-effort — refreshPerVideo never fails the tick. */
      if (wantInsights || !state.lastPerVideoAt) refreshPerVideo();

      if (Date.now() >= state.endsAt || state.tickCount >= MAX_TICKS) {
        endSession("timeout");
      }
    });
  }

  /* ---------------- Session lifecycle ---------------- */
  function startTimers() {
    stopTimers();
    countdownTimer = setInterval(function () {
      if (!state.active) return;
      if (Date.now() >= state.endsAt) { endSession("timeout"); return; }
      renderCountdown();
    }, 1000);
    tickTimer = setInterval(runTick, POLL_SECONDS * 1000);
  }
  function stopTimers() {
    if (countTimerIsSet(countdownTimer)) clearInterval(countdownTimer);
    if (countTimerIsSet(tickTimer)) clearInterval(tickTimer);
    countdownTimer = null;
    tickTimer = null;
  }
  function countTimerIsSet(t) { return t !== null && t !== undefined; }

  function startLiveScan() {
    if (state.active) { render(); return Promise.resolve(false); }
    var now = Date.now();
    var gate = startGate(now);
    if (gate) { render(); return Promise.resolve(false); }
    /* Gate 1 — connection. /api/session is the only no-throw check:
       it returns 200 with connected:false instead of a 401. */
    return apiFetch("/api/session").then(function (r) {
      if (!r.res || !r.res.ok) { showGateText(lt("livescan.gateNotConnected")); return false; }
      var d = r.data || {};
      if (d.connected !== true) {
        showGateText(d.reason === "no_token" || d.reason === "ig_unresolved"
          ? lt("livescan.gateTokenExpired")
          : lt("livescan.gateNotConnected"));
        return false;
      }
      var gate2 = startGate(Date.now());
      if (gate2) { render(); return false; }
      beginSession();
      return true;
    }, function () {
      showGateText(lt("livescan.gateNotConnected"));
      return false;
    });
  }

  function beginSession() {
    var now = Date.now();
    state.active = true;
    state.sessionId = newSessionId();
    state.startedAt = now;
    state.endsAt = now + SESSION_SECONDS * 1000;
    state.tickCount = 0;
    state.consecutiveFailures = 0;
    state.baseline = null;
    state.latest = null;
    state.lastTickAt = 0;
    state.lastInsightsAt = 0;
    var sessions = pruneSessions(now);
    sessions.push(now);
    lsSet(LS_SESSIONS, sessions);
    lsSet(LS_ACTIVE, {
      sessionId: state.sessionId, startedAt: state.startedAt,
      endsAt: state.endsAt, tickCount: 0
    });
    hideGate();
    hideEndReason();
    startTimers();
    runTick(); /* first tick at once — the 5 s cadence is the gap after it */
    render();
  }

  function endSession(reason) {
    if (!state.active && !state.sessionId) return;
    stopTimers();
    state.active = false;
    state.ticking = false;
    state.lastEnd = { reason: reason, at: Date.now() };
    lsSet(LS_LAST_END, state.lastEnd);
    lsDel(LS_ACTIVE);
    if (reason === "rate_limited") {
      lsSet(LS_COOLDOWN_UNTIL, Date.now() + COOLDOWN_SECONDS * 1000);
    }
    render();
  }
  function stopLiveScan() { if (state.active) endSession("manual"); }

  /* ---------------- Render ---------------- */
  function setText(node, text) { if (node) node.textContent = text; }
  function showGateText(msg) {
    state.gateMessage = msg || null;
    if (!els.gate) return;
    setText(els.gate, msg);
    els.gate.hidden = !msg;
  }
  function hideGate() {
    state.gateMessage = null;
    if (els.gate) els.gate.hidden = true;
  }
  function hideEndReason() { if (els.endReason) els.endReason.hidden = true; }

  function renderStatus() {
    if (!els.statusText) return;
    var now = Date.now();
    if (state.active) {
      setText(els.statusText, lt("livescan.statusLive"));
    } else if (cooldownUntil() > now) {
      setText(els.statusText, lt("livescan.statusCooldown"));
    } else {
      setText(els.statusText, lt("livescan.statusIdle"));
    }
    if (els.statusPill) {
      els.statusPill.classList.toggle("is-live", state.active);
      els.statusPill.classList.toggle("is-cooldown", !state.active && cooldownUntil() > now);
    }
  }

  function renderCountdown() {
    if (!els.countdown || !els.tick) return;
    if (state.active) {
      setText(els.countdown, lt("livescan.countdown", (function () {
        var p = fmtCountdown(state.endsAt - Date.now()).split(":");
        return { m: p[0], ss: p[1] };
      })()));
      els.countdown.hidden = false;
      setText(els.tick, lt("livescan.tick", { n: state.tickCount }));
      els.tick.hidden = false;
    } else {
      els.countdown.hidden = true;
      els.tick.hidden = true;
    }
  }

  function renderAccount() {
    var base = state.baseline;
    var cur = state.latest;
    for (var i = 0; i < ACCOUNT_ROWS.length; i++) {
      var row = ACCOUNT_ROWS[i];
      var valueEl = q(row[0]);
      var deltaEl = q(row[1]);
      var src = row[3];
      var curVal = cur ? numOrNull(cur[src][row[2]]) : null;
      var baseVal = base ? numOrNull(base[src][row[2]]) : null;
      setText(valueEl, fmtNum(curVal));
      if (deltaEl) {
        setText(deltaEl, deltaText(baseVal, curVal));
        deltaEl.classList.toggle("is-up", baseVal !== null && curVal !== null && curVal > baseVal);
        deltaEl.classList.toggle("is-down", baseVal !== null && curVal !== null && curVal < baseVal);
      }
    }
  }

  function renderVideos() {
    if (!els.videoList) return;
    var cur = state.latest;
    var base = state.baseline;
    els.videoList.textContent = "";
    var items = [];
    if (cur) {
      for (var id in cur.media) {
        if (Object.prototype.hasOwnProperty.call(cur.media, id)) {
          items.push({ id: id, m: cur.media[id] });
        }
      }
      items.sort(function (a, b) {
        return String(b.m.timestamp || "").localeCompare(String(a.m.timestamp || ""));
      });
      items = items.slice(0, VIDEO_ROWS_MAX);
    }
    if (els.videosEmpty) els.videosEmpty.hidden = items.length !== 0;
    for (var i = 0; i < items.length; i++) {
      (function (entry) {
        var m = entry.m;
        var b = base && base.media[entry.id] ? base.media[entry.id] : null;
        var row = document.createElement("article");
        row.className = "livescan-video card";
        if (m.thumbnail) {
          var img = document.createElement("img");
          img.className = "livescan-video-thumb";
          img.src = m.thumbnail;
          img.alt = (m.caption || "Instagram post").slice(0, 120);
          img.loading = "lazy";
          row.appendChild(img);
        }
        var body = document.createElement("div");
        body.className = "livescan-video-body";
        if (m.caption) {
          var cap = document.createElement("p");
          cap.className = "livescan-video-caption";
          cap.textContent = m.caption;
          body.appendChild(cap);
        }
        var nums = document.createElement("p");
        nums.className = "livescan-video-nums muted small";
        /* PV-pervideo: views/reach from per-video insights when
           available for this video (state.perVideo, refreshed with
           the insights cadence); "—" otherwise — never invented. */
        var pv = state.perVideo ? state.perVideo[entry.id] : null;
        var viewsTxt = pv && typeof pv.views === "number" ? fmtNum(pv.views) : "—";
        var reachTxt = pv && typeof pv.reach === "number" ? fmtNum(pv.reach) : "—";
        nums.textContent =
          lt("livescan.videoLikes") + ": " + fmtNum(m.likes) +
          " (" + deltaText(b ? b.likes : null, m.likes) + ") · " +
          lt("livescan.videoComments") + ": " + fmtNum(m.comments) +
          " (" + deltaText(b ? b.comments : null, m.comments) + ") · " +
          lt("livescan.videoViews") + ": " + viewsTxt +
          " · " + lt("livescan.videoReach") + ": " + reachTxt;
        body.appendChild(nums);
        if (m.permalink) {
          var link = document.createElement("a");
          link.href = m.permalink;
          link.target = "_blank";
          link.rel = "noopener";
          link.textContent = m.permalink;
          body.appendChild(link);
        }
        row.appendChild(body);
        els.videoList.appendChild(row);
      })(items[i]);
    }
  }

  function renderUpdated() {
    if (!els.lastUpdated) return;
    if (state.lastTickAt) {
      setText(els.lastUpdated, lt("livescan.lastUpdated", { time: fmtClockIST(state.lastTickAt) }));
    } else {
      setText(els.lastUpdated, lt("livescan.neverUpdated"));
    }
    /* Stale, named with its age: values older than one poll interval
       are shown as old, never as fresh. */
    if (els.stale) {
      if (state.lastTickAt && Date.now() - state.lastTickAt > POLL_SECONDS * 1000) {
        setText(els.stale, lt("livescan.stale", { time: fmtClockIST(state.lastTickAt) }));
        els.stale.hidden = false;
      } else {
        els.stale.hidden = true;
      }
    }
  }

  function renderEndReason() {
    if (!els.endReason) return;
    var last = state.lastEnd || lsGet(LS_LAST_END);
    if (!last || !last.reason) { els.endReason.hidden = true; return; }
    var END_KEYS = {
      timeout: "livescan.endTimeout",
      manual: "livescan.endManual",
      rate_limited: "livescan.endRateLimited",
      offline: "livescan.endOffline",
      token_expired: "livescan.endTokenExpired"
    };
    var key = END_KEYS[last.reason] || "livescan.endTimeout";
    setText(els.endReason, lt(key));
    els.endReason.hidden = false;
  }

  function render() {
    if (!root) return;
    collectEls();
    renderStatus();
    renderCountdown();
    renderAccount();
    renderVideos();
    renderUpdated();
    renderEndReason();
    var now = Date.now();
    if (!state.active) {
      var gate = startGate(now);
      if (state.gateMessage) showGateText(state.gateMessage);
      else if (gate) showGateText(gateMessage(gate));
      else hideGate();
    } else {
      hideGate();
    }
    if (els.startBtn) els.startBtn.hidden = state.active;
    if (els.stopBtn) els.stopBtn.hidden = !state.active;
  }

  /* Re-render from current state — language switch, tab return,
     visibility return. Starts no session and forces no tick. */
  function refreshLiveScan() {
    if (!root) return;
    if (state.active && Date.now() >= state.endsAt) { endSession("timeout"); return; }
    render();
  }

  /* ---------------- Mount ---------------- */
  function mountLiveScan(rootEl) {
    root = rootEl || document.getElementById("liveScanSection");
    if (!root) return null;
    collectEls();
    state.lastEnd = lsGet(LS_LAST_END);

    if (els.startBtn && !els.startBtn.dataset.wired) {
      els.startBtn.dataset.wired = "1";
      els.startBtn.addEventListener("click", function () { startLiveScan(); });
    }
    if (els.stopBtn && !els.stopBtn.dataset.wired) {
      els.stopBtn.dataset.wired = "1";
      els.stopBtn.addEventListener("click", function () { stopLiveScan(); });
    }

    /* Resume a session that was active in this browser when the page
       reloaded — the 5-minute clock keeps running from its start. */
    var saved = lsGet(LS_ACTIVE);
    if (saved && saved.endsAt && Date.now() < saved.endsAt && saved.startedAt) {
      state.active = true;
      state.sessionId = saved.sessionId || null;
      state.startedAt = saved.startedAt;
      state.endsAt = saved.endsAt;
      state.tickCount = typeof saved.tickCount === "number" ? saved.tickCount : 0;
      state.consecutiveFailures = 0;
      startTimers();
      runTick();
    } else if (saved) {
      lsDel(LS_ACTIVE);
    }

    /* When idle, re-read the gate state every 5 minutes (A4) so a
       cooldown / hourly limit expiring is picked up without reload. */
    if (idleTimer) clearInterval(idleTimer);
    idleTimer = setInterval(function () { if (!state.active) render(); }, 5 * 60 * 1000);

    render();
    return api;
  }

  document.addEventListener("visibilitychange", function () {
    if (!document.hidden) refreshLiveScan();
  });
  window.addEventListener("pageshow", function () { refreshLiveScan(); });

  var api = {
    mountLiveScan: mountLiveScan,
    refreshLiveScan: refreshLiveScan,
    startLiveScan: startLiveScan,
    stopLiveScan: stopLiveScan,
    config: {
      pollSeconds: POLL_SECONDS,
      sessionSeconds: SESSION_SECONDS,
      maxTicks: MAX_TICKS,
      hourlySessionLimit: HOURLY_SESSION_LIMIT,
      cooldownSeconds: COOLDOWN_SECONDS,
      insightsEveryTicks: INSIGHTS_EVERY_TICKS,
      offlineAfterFailures: OFFLINE_AFTER_FAILURES,
      backgroundMinutes: BACKGROUND_MINUTES
    },
    getState: function () {
      return {
        active: state.active,
        sessionId: state.sessionId,
        tickCount: state.tickCount,
        remainingSeconds: state.active ? Math.max(0, Math.ceil((state.endsAt - Date.now()) / 1000)) : 0,
        lastTickAt: state.lastTickAt,
        lastEnd: state.lastEnd
      };
    }
  };

  window.NextViralLiveScan = api;

  /* Auto-mount when the section markup is already in the page. */
  function autoMount() {
    if (document.getElementById("liveScanSection")) mountLiveScan();
  }
  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", autoMount);
  } else {
    autoMount();
  }
})();

/* ==================================================================
   B9 integration — tab wiring (added by the B9 integrator, 2026-11-26).
   Runs after every section IIFE above, so all window.* section APIs
   exist. Registers the six tab sections with B1's shell, then mounts
   the shell (Overview mounts immediately; other tabs lazy-mount on
   first open). Live Scan (B8) auto-mounted at eval time and lives
   after the Recent-posts block, so it needs no registration here.
   Reports has no separate section: B5's markup already contains the
   Reports block, so the Reports tab holds a note + a button that
   opens the History tab. The B3 -> B6 chosen-videos bridge
   (setSelectedVideos) is NOT wired: B3 never calls it, and adding
   that call would change B3's logic — left as a known gap.
   ================================================================== */
(function () {
  "use strict";

  /* B5 post provider: the site's already-loaded media, adapted to the
     shape B5 expects ({ id, timestamp, likes, comments, ... }).
     Shares/saves/reach/views are null — /api/media never returns them —
     so B5 honestly shows "—" for engagement-dependent cells. */
  function historyPostProvider() {
    if (!Array.isArray(lastMediaItems)) return [];
    return lastMediaItems.map(function (m) {
      return {
        id: m.id,
        timestamp: m.timestamp || null,
        likes: typeof m.like_count === "number" ? m.like_count : null,
        comments: typeof m.comments_count === "number" ? m.comments_count : null,
        shares: null,
        saves: null,
        reach: null,
        views: null
      };
    });
  }

  var D = window.NextViralDashboard;
  if (D && typeof D.registerSection === "function") {
    D.registerSection("content", {
      mount: function (panel) {
        nvMounted.content = true;
        var a = window.NextViralContent && typeof window.NextViralContent.mountContent === "function"
          ? window.NextViralContent.mountContent(panel) : false;
        var b = window.NextViralPlanner && typeof window.NextViralPlanner.mountCalendar === "function"
          ? window.NextViralPlanner.mountCalendar(panel) : false;
        /* mountCalendar() also renders the grid planner (shared posts). */
        return (a || b) ? true : false;
      },
      refresh: function () {
        var jobs = [];
        if (window.NextViralContent) jobs.push(Promise.resolve(window.NextViralContent.refreshContent()));
        if (window.NextViralPlanner) jobs.push(Promise.resolve(window.NextViralPlanner.refreshPlanner()));
        return Promise.allSettled(jobs);
      }
    });
    D.registerSection("comments", {
      mount: function (panel) {
        nvMounted.comments = true;
        return (typeof window.mountComments === "function") ? window.mountComments(panel) : false;
      },
      refresh: function () {
        return (typeof window.refreshComments === "function") ? window.refreshComments() : Promise.resolve(false);
      }
    });
    D.registerSection("trends", {
      mount: function (panel) {
        nvMounted.trends = true;
        return (typeof window.mountTrends === "function") ? window.mountTrends(panel) : false;
      },
      refresh: function () {
        return (typeof window.refreshTrends === "function") ? window.refreshTrends() : Promise.resolve(false);
      }
    });
    D.registerSection("history", {
      mount: function (panel) {
        nvMounted.history = true;
        return (typeof window.mountHistory === "function")
          ? window.mountHistory(panel, { getPosts: historyPostProvider }) : false;
      },
      refresh: function () {
        return (typeof window.refreshHistory === "function") ? window.refreshHistory() : Promise.resolve(false);
      }
    });
    D.registerSection("settings", {
      mount: function (panel) {
        nvMounted.settings = true;
        /* Both sections find their own markup by id; B6 already
           auto-mounted at eval, B7 guards double-mount itself. */
        var a = (typeof window.mountAutomation === "function") ? window.mountAutomation() : false;
        var b = (typeof window.mountMuse === "function") ? window.mountMuse() : false;
        return (a || b) ? true : false;
      },
      refresh: function () {
        if (typeof window.refreshAutomation === "function") window.refreshAutomation();
        if (typeof window.refreshMuse === "function") window.refreshMuse();
        return Promise.resolve(true);
      }
    });
  }

  /* Reports tab: open the History tab, where B5's Reports block lives. */
  var reportsBtn = $("reportsOpenBtn");
  if (reportsBtn && !reportsBtn.dataset.wired) {
    reportsBtn.dataset.wired = "1";
    reportsBtn.addEventListener("click", function () {
      if (D && typeof D.showTab === "function") D.showTab("history");
    });
  }

  /* Mount the 7-tab shell (B1 README step 4). Overview mounts now;
     the other tabs mount lazily on first open. */
  if (D && typeof D.mountTabShell === "function") D.mountTabShell();
})();
