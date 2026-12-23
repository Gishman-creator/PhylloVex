# 3. The mobile app and the web version

## Mobile app (planned, not built)

From the conversation:
- Setup: crops, location, language, alert preference
- Guided camera with a quality check
- Offline recognition with an "Unsure" answer
- Two or three visual signs to check, and treatment in three steps
- Reports that wait for signal, and phone-to-phone sending
- Alerts for the farmer's own crops nearby
- The 7-day "Did it work?" question

It must suit **budget Android phones** and work in the languages of each country, starting with English, Kinyarwanda and French.

## Web version (design built now)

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
| Roadmap | `/roadmap` | What is done and what comes next |
| Contact | `/contact` | Form design; nothing is sent |
| Dashboard preview | `/sign-in` | Choose a dashboard. There is no account or password |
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
| Settings | `/admin/settings` | Notifications, outbreak rules, reviewer rules, languages, privacy and display |

### What is real and what is not
Buttons in the dashboards change what you see until you refresh the page. Nothing is saved or sent. **All people, reports, outbreaks and numbers are invented sample data**, even though the maps show real places (Huye and Gisagara in Rwanda). No country is really open. The location is an **[Assumption]**, based on Kinyarwanda and "district/sector" appearing in the conversation.
