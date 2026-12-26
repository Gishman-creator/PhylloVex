# 3. The mobile app and the web version

## Mobile app (design built now)

You can open it on a phone and click through every screen. **It is only the design:** the camera and the recognition are pretend, and nothing is saved or sent.

| Screen | What the farmer does there |
|---|---|
| Welcome and setup | Chooses language, crops, place and how to be warned, in four short steps |
| Home | Starts a photo check. Sees a warning nearby and the 7-day question |
| Photo check | Chooses the plant and fills the box with one leaf. The app says "clear", "not sure" or "too blurry" |
| Answer | Sees the likely problem, how sure the app is, signs to compare, and treatment in three steps |
| Photos | Follows each photo: waiting for signal, with a reviewer, or answered |
| Warnings | Sees what is confirmed nearby, how far away, and what to look for |
| Did it work? | Answers better, same or worse, and can ask for help |
| Settings | Changes crops, place, warnings, quiet nights and data use |

Still to come: the real camera and recognition, saving on the phone, sending to the backend, phone-to-phone sending, and Kinyarwanda and French checked by fluent speakers.

It must suit **budget Android phones** and work in the languages of each country, starting with English, Kinyarwanda and French.

## Web version (working, with sample data)

The conversation only describes the map dashboard for the people who check reports. The public pages and the administrator dashboard were requested separately, and their detailed contents are **[Assumption]**.

### Public website
| Page | Address | Purpose |
|---|---|---|
| Home | `/` | What PhylloVex is, with a field map that follows your scrolling, cards you can try, and a look at both dashboards |
| How it works | `/how-it-works` | The journey from photo to follow-up |
| Features | `/features` | What it does, and what is different |
| Countries | `/countries` | World map, and what a farmer sees in an open or closed country |
| Become a reviewer | `/become-a-reviewer` | What reviewers do, the steps, and where they are needed |
| Apply | `/become-a-reviewer/apply` | The application, in five short steps |
| Check my application | `/become-a-reviewer/status` | Progress, questions from the administrator, next step |
| Photo test | `/become-a-reviewer/test` | Name the problem in five photos |
| Invitation | `/invitation` | What an invited person sees |
| Trust and data | `/trust` | Uncertainty, human checks and privacy principles |
| About | `/about` | The project, its principles and its stage |
| Reviewer sign in | `/sign-in` | For reviewers and PhylloVex staff, with email and password. Farmers don't need it |
| New password | `/new-password` | Opens from a private link made by an administrator |
| Photo credits | `/credits` | Who took each photo, and its licence |

### Reviewer dashboard
| Page | Address | Purpose |
|---|---|---|
| Overview | `/reviewer` | Map with the border of the chosen place, a full-screen view, and the most urgent outbreaks |
| Reports | `/reviewer/reports` | Review photos, read about the pest or disease, then confirm, dismiss, correct or ask a colleague |
| Outbreaks | `/reviewer/outbreaks` | Groups of reports, split into pests and diseases, and why each has its priority |
| Alerts | `/reviewer/alerts` | Choose the distance, then preview the message and the farmers it reaches |
| Check-ins | `/reviewer/check-ins` | Answers to "Did the spread stop?" |
| Second checks | `/reviewer/second-checks` | Lead reviewers agree or disagree with trial decisions |
| Settings | `/reviewer/settings` | What I review, asking to cover more, notifications, quiet hours, languages, usual warning distance, time away and display |

### Administrator dashboard
| Page | Address | Purpose |
|---|---|---|
| Overview | `/admin` | What needs attention in every country |
| People | `/admin/people` | Invite reviewers, change what they cover, pause or remove them |
| Applications | `/admin/applications` | Check proof, ask questions, send the test, start the trial, approve or decline |
| Countries | `/admin/countries` | Get a country ready, open or pause it, and see who covers each place |
| Crops and pests | `/admin/crops` | Crop packs and photos waiting to improve recognition |
| Data sources | `/admin/sources` | Outside sources, licences and freshness |
| Messages | `/admin/messages` | Messages people sent. The contact page was removed, so no new ones arrive |
| Settings | `/admin/settings` | Notifications, outbreak rules, reviewer rules, languages, privacy and display |

### What is real and what is not
Sign-in, decisions, applications, invitations and settings are really saved, and the backend checks what each person may do. No email, SMS or WhatsApp message goes out: an administrator copies invitation and password links and sends them. Warnings are saved, but no phone receives them yet. **All people, reports, outbreaks and numbers are invented sample data**, even though the maps show real places (Huye and Gisagara in Rwanda). No country is really open. The location is an **[Assumption]**, based on Kinyarwanda and "district/sector" appearing in the conversation.
