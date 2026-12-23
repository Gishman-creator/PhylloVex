# 1. The product

Everything here comes from the Gemini conversation unless it is marked **[Assumption]** or **[Decided later]**. The second mark means it was agreed while designing: PhylloVex is run by a company, works in any country, and calls its checkers **reviewers** (the conversation says "officers").

## In one sentence

PhylloVex lets farmers photograph a sick plant, has a trained reviewer confirm what it is, and warns nearby farmers who grow the same crop.

## The problem

- A photo of one leaf shows what that leaf looks like today. It cannot say whether the problem is a one-off or part of something spreading.
- Regional pest news shows broad risk. It cannot say what is happening on one particular plot.
- Many apps that try to recognise "every plant disease in the world" do badly on real farms, where photos are blurry, dark or have messy backgrounds.
- Farmers may have no internet signal in the field, sometimes for days.
- Advice that starts with chemicals costs more and can add to pesticide runoff.

## The solution

PhylloVex joins two kinds of information: photos from farmers, and outside information about pests, seasons and weather. A person, the reviewer, makes the final call before anyone is warned.

| Stage | From the farmer | From outside sources | What it produces |
|---|---|---|---|
| Setup | Crops and location | Which pests occur in that region and season | Only the relevant pest pack is loaded |
| Scan | Photo and how sure the app is | Nearby confirmed reports, weather | "Matches what is active nearby" or "Unusual here, check carefully" |
| Grouping | Location and time of each report | Public advisories and reference maps | Possible outbreaks, separated from normal background levels |
| Reviewer check and alert | Photo and the farmer's yes/no answer | Place borders, list of reviewers by place and crop | A warning only to farmers with that crop in that area |

## Users and roles

| Role | What they do | Where |
|---|---|---|
| **Farmer** | Chooses crops and location, takes photos, receives warnings and simple treatment steps, answers the 7-day check-in | Mobile app, with SMS as a fallback |
| **Reviewer** | Someone who knows crops, approved by PhylloVex for certain crops and places. Confirms or dismisses reports and prepares warnings | Web dashboard |
| **Lead reviewer** **[Decided later]** | An experienced reviewer who also checks the decisions of people on trial | Web dashboard |
| **Administrator** | Works for the PhylloVex company. Checks applications, invites people, opens countries, looks after crops and data sources | Web dashboard. **[Decided later]** The conversation never mentions an administrator. |

## Who runs it **[Decided later]**

- **The company runs PhylloVex.** It is not a government system. A government or an organisation could become a partner later.
- **Administrators work for the company.** Only the company can add one. Nobody can apply to be one.
- **Warnings are not official notices.** In many countries only the government can declare an outbreak, so the rules must be checked before opening in each country.

### How someone becomes a reviewer

There are two ways in: **apply** on the website, or be **invited** by an administrator. The checks are the same for both.

1. **Proof.** An administrator checks who they are, their training or work, a person who knows them, and any conflict of interest, such as selling pesticides.
2. **Photo test.** They name the problem in sample photos. The starting pass mark is 80%.
3. **Trial.** A lead reviewer checks their first 10 decisions. None of them warns farmers until the lead reviewer agrees.
4. **Approval** for certain crops and places. They can ask for more later. Approval can be paused or removed.

### Working in many countries

- Countries open **one at a time**, when crops, languages, treatment advice, local rules and reviewers are ready.
- Each country keeps its **own place names**: districts in Rwanda, counties in Kenya.
- In a country that is not open, people see "Not available here yet" and can join a waiting list.
- A place without a reviewer still works: its reports go to the company team.
- Pests ignore borders, so warnings follow **distance**. They only reach farmers in open countries.

**Still to decide:** whether reviewers are paid, volunteers, or a mix.

## How it works, step by step

### 1. Setup (once, about 30 seconds)
- Pick crops, for example maize, beans, cassava or coffee. The phone downloads only the small recognition pack for those crops.
- Set the location by GPS, or by choosing a country and place.
- Choose how to be warned (app or SMS) and in which language (English, Kinyarwanda and French first; more as countries open).

### 2. Taking a photo (works offline)
- A box on screen guides the farmer to fill the frame with the leaf, stem or pest.
- **Quality check:** too blurry, dark or far away means a prompt to retake it.
- **Recognition:** the phone compares the photo with the problems known for that crop.
- **Sure enough (above about 75%):** shows the likely problem, two or three things to look for, and a safe first step.
- **Not sure enough (below about 75%):** says "Unsure, needs review" and sends the photo to a person.

### 3. Sending and grouping reports
- When signal returns, the phone sends a small version of the photo with crop, location, time, confidence and the farmer's own yes/no answer.
- Three or more reports of the same pest within a few kilometres in a short time (for example 7 days) are flagged as a **suspected outbreak**.

### 4. The reviewer decides
- Suspected outbreaks appear on a map, most urgent first.
- The reviewer confirms or dismisses each report with one tap, or asks a colleague.
- **Confirmed:** nearby farmers growing that crop are warned.
- **Dismissed or corrected:** the photo goes into a review bucket, used later to improve the recognition.

## Features that set it apart

1. **Neighbourhood alerts.** When a reviewer confirms an outbreak, a warning zone of about 3 to 5 km is worked out, taking wind and terrain into account. Only farmers in it with that crop get a short SMS or WhatsApp message.
2. **Low-cost treatment first.**
   - Step 1, free: hand-picking, ash or soil in the maize whorl, removing infected plants.
   - Step 2, low-toxicity: neem extract, trap plants between crops.
   - Step 3, targeted chemical: only past a severity limit, always showing protective gear and how long to wait before harvest.
3. **"Did it work?" after 7 days.** One tap: has the spread stopped? Yes, same or worse. This builds local evidence of what works.
4. **Phone-to-phone sending.** With no signal for days, a small report can pass by Bluetooth or Wi-Fi Direct to a reviewer or another user heading into town.
5. **A priority score that explains itself.** It combines the photo result with weather, season and nearby cases. The conversation's example: a 68% fall armyworm match becomes high priority because humidity is high and two confirmed cases are 4 km upwind.

## Starting small

The conversation strongly recommends **3 to 5 serious local problems** and not everything at once. Its examples are maize fall armyworm, cassava mosaic disease and coffee leaf rust. The final list is still to be chosen. The website's sample data also uses bean rust, so that all four crops have an example. **[Assumption]**

## Similar projects

This is what Gemini reported. It has **not been independently checked**, so confirm it before using it in a pitch.

| Project | Described strength | Described gap that PhylloVex aims at |
|---|---|---|
| PlantVillage Nuru | Free, works offline, large partners | Mostly one-way diagnosis and national dashboards, little neighbour-level grouping |
| Plantix | Huge photo library, polished app | Mostly needs internet, leans towards selling products, no expert check |
| PlanteSaine | Offline recognition plus a warning map | A research pilot tied to certain regions |
| Tumaini | Accurate on bananas | One crop only |
| Croplyx | Satellite and weather forecasting | No offline leaf photos and no expert confirmation |

**The pitch line from the conversation:** "Nuru diagnoses one leaf; our app turns confirmed diagnoses into a neighborhood shield that cuts crop loss and unnecessary pesticide use." The second half is a goal. There is no evidence for it yet.
