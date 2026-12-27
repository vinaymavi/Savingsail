# AI expense extraction: 100 test cases

Status: proposed evaluation set; accuracy targets are goals, not measured results. Run the actual on-device model and record results separately.

## Setup and scoring

- Use typed text and set the device's local date to **2026-12-06** for this test run. “Today” and “yesterday” are relative to this date; never change the date on a device with real financial data. Alternatively calculate the corresponding dates before scoring.
- Use INR and the ten default tags: Groceries, Dining, Transport, Shopping, Bills & Utilities, Rent & Housing, Healthcare, Entertainment, Subscriptions and Travel. Create or restore these tags in a test database if they were changed.
- Do not save the generated drafts. Run each phrase separately through text-to-expense review.
- Expected rows use **amount in rupees | date | example description | expected tag**. Amounts are exact, including paise. Each semicolon separates a separate draft, including identical purchases. Draft order does not matter.
- Descriptions are examples, not exact strings: accept a concise equivalent grounded in the phrase, ideally 2–4 words when there is enough detail. A single word is acceptable when that is all the input supports. Do not accept invented details.
- For repeatable scoring, the listed tag is required. Additional existing tags may be accepted if clearly relevant; invented or unrelated tags fail. This is a test convention, not a new product requirement requiring tags.
- A case passes only if **all** expected drafts are present, with correct count, amounts, dates, grounded descriptions and tags, with no extra drafts. For missing-amount cases, expect the same-screen missing-amount error; no amount may be invented.
- Case accuracy = passed cases ÷ cases in that group × 100. Record failures per field too, so a description mismatch can be distinguished from an incorrect amount. A single run does not prove production accuracy; repeat on representative devices and note model/device/version and date.
- Targets: Basic **100% (40/40)**; Intermediate **>95% (at least 34/35)**; Advanced **>90% and <95% (23/25 = 92%)**. The advanced upper bound follows the requested range; higher accuracy is desirable even though it lies outside that stated band.

## Basic (40 cases)

### Case 001

**Phrase:** I spent ₹80 on coffee today.

**Expected:**

- Draft count: **1**.
- ₹80.00 | 2026-12-06 | Coffee | Dining

### Case 002

**Phrase:** I paid ₹250 for lunch today.

**Expected:**

- Draft count: **1**.
- ₹250.00 | 2026-12-06 | Lunch | Dining

### Case 003

**Phrase:** Today I spent ₹450 on groceries.

**Expected:**

- Draft count: **1**.
- ₹450.00 | 2026-12-06 | Groceries | Groceries

### Case 004

**Phrase:** I paid ₹120 for a taxi today.

**Expected:**

- Draft count: **1**.
- ₹120.00 | 2026-12-06 | Taxi fare | Transport

### Case 005

**Phrase:** I spent ₹999 on my internet bill today.

**Expected:**

- Draft count: **1**.
- ₹999.00 | 2026-12-06 | Internet bill | Bills & Utilities

### Case 006

**Phrase:** Today I paid ₹600 for medicine.

**Expected:**

- Draft count: **1**.
- ₹600.00 | 2026-12-06 | Medicine | Healthcare

### Case 007

**Phrase:** I spent ₹200 on petrol today.

**Expected:**

- Draft count: **1**.
- ₹200.00 | 2026-12-06 | Petrol | Transport

### Case 008

**Phrase:** I paid ₹350 for a movie ticket today.

**Expected:**

- Draft count: **1**.
- ₹350.00 | 2026-12-06 | Movie ticket | Entertainment

### Case 009

**Phrase:** Today I spent ₹1,200 on clothes.

**Expected:**

- Draft count: **1**.
- ₹1200.00 | 2026-12-06 | Clothes | Shopping

### Case 010

**Phrase:** I paid ₹15,000 for rent today.

**Expected:**

- Draft count: **1**.
- ₹15000.00 | 2026-12-06 | Rent | Rent & Housing

### Case 011

**Phrase:** Today I paid ₹299 for my streaming subscription.

**Expected:**

- Draft count: **1**.
- ₹299.00 | 2026-12-06 | Streaming subscription | Subscriptions

### Case 012

**Phrase:** I spent ₹2,500 on a flight ticket today.

**Expected:**

- Draft count: **1**.
- ₹2500.00 | 2026-12-06 | Flight ticket | Travel

### Case 013

**Phrase:** Today I paid ₹75 for tea.

**Expected:**

- Draft count: **1**.
- ₹75.00 | 2026-12-06 | Tea | Dining

### Case 014

**Phrase:** I spent ₹180 on dinner today.

**Expected:**

- Draft count: **1**.
- ₹180.00 | 2026-12-06 | Dinner | Dining

### Case 015

**Phrase:** Today I paid ₹90 for a bus ticket.

**Expected:**

- Draft count: **1**.
- ₹90.00 | 2026-12-06 | Bus ticket | Transport

### Case 016

**Phrase:** I paid ₹700 for vegetables today.

**Expected:**

- Draft count: **1**.
- ₹700.00 | 2026-12-06 | Vegetables | Groceries

### Case 017

**Phrase:** Today I paid ₹850 for an electricity bill.

**Expected:**

- Draft count: **1**.
- ₹850.00 | 2026-12-06 | Electricity bill | Bills & Utilities

### Case 018

**Phrase:** I spent ₹1,000 on a doctor consultation today.

**Expected:**

- Draft count: **1**.
- ₹1000.00 | 2026-12-06 | Doctor consultation | Healthcare

### Case 019

**Phrase:** Today I paid ₹500 for shoes.

**Expected:**

- Draft count: **1**.
- ₹500.00 | 2026-12-06 | Shoes | Shopping

### Case 020

**Phrase:** I spent ₹100 on breakfast today.

**Expected:**

- Draft count: **1**.
- ₹100.00 | 2026-12-06 | Breakfast | Dining

### Case 021

**Phrase:** I paid ₹40 for parking today.

**Expected:**

- Draft count: **1**.
- ₹40.00 | 2026-12-06 | Parking | Transport

### Case 022

**Phrase:** Today I paid ₹600 for a hotel room.

**Expected:**

- Draft count: **1**.
- ₹600.00 | 2026-12-06 | Hotel room | Travel

### Case 023

**Phrase:** I spent ₹100 on coffee and ₹200 on lunch today.

**Expected:**

- Draft count: **2**.
- ₹100.00 | 2026-12-06 | Coffee | Dining
- ₹200.00 | 2026-12-06 | Lunch | Dining

### Case 024

**Phrase:** Today I paid ₹500 for groceries and ₹150 for a taxi.

**Expected:**

- Draft count: **2**.
- ₹500.00 | 2026-12-06 | Groceries | Groceries
- ₹150.00 | 2026-12-06 | Taxi fare | Transport

### Case 025

**Phrase:** I paid ₹80 for tea and ₹120 for dinner today.

**Expected:**

- Draft count: **2**.
- ₹80.00 | 2026-12-06 | Tea | Dining
- ₹120.00 | 2026-12-06 | Dinner | Dining

### Case 026

**Phrase:** Today I spent ₹300 on petrol and ₹50 on parking.

**Expected:**

- Draft count: **2**.
- ₹300.00 | 2026-12-06 | Petrol | Transport
- ₹50.00 | 2026-12-06 | Parking | Transport

### Case 027

**Phrase:** I paid ₹400 for medicine and ₹800 for a doctor consultation today.

**Expected:**

- Draft count: **2**.
- ₹400.00 | 2026-12-06 | Medicine | Healthcare
- ₹800.00 | 2026-12-06 | Doctor consultation | Healthcare

### Case 028

**Phrase:** Today I spent ₹900 on clothes and ₹500 on shoes.

**Expected:**

- Draft count: **2**.
- ₹900.00 | 2026-12-06 | Clothes | Shopping
- ₹500.00 | 2026-12-06 | Shoes | Shopping

### Case 029

**Phrase:** I paid ₹650 for electricity and ₹450 for internet today.

**Expected:**

- Draft count: **2**.
- ₹650.00 | 2026-12-06 | Electricity bill | Bills & Utilities
- ₹450.00 | 2026-12-06 | Internet bill | Bills & Utilities

### Case 030

**Phrase:** Today I spent ₹200 on a movie and ₹100 on dinner.

**Expected:**

- Draft count: **2**.
- ₹200.00 | 2026-12-06 | Movie ticket | Entertainment
- ₹100.00 | 2026-12-06 | Dinner | Dining

### Case 031

**Phrase:** I paid ₹100 for coffee, ₹200 for lunch, and ₹300 for groceries today.

**Expected:**

- Draft count: **3**.
- ₹100.00 | 2026-12-06 | Coffee | Dining
- ₹200.00 | 2026-12-06 | Lunch | Dining
- ₹300.00 | 2026-12-06 | Groceries | Groceries

### Case 032

**Phrase:** Today I spent ₹50 on a bus, ₹75 on a taxi, and ₹25 on parking.

**Expected:**

- Draft count: **3**.
- ₹50.00 | 2026-12-06 | Bus fare | Transport
- ₹75.00 | 2026-12-06 | Taxi fare | Transport
- ₹25.00 | 2026-12-06 | Parking | Transport

### Case 033

**Phrase:** I paid ₹10 for tea today.

**Expected:**

- Draft count: **1**.
- ₹10.00 | 2026-12-06 | Tea | Dining

### Case 034

**Phrase:** Today I spent ₹1 on a toffee.

**Expected:**

- Draft count: **1**.
- ₹1.00 | 2026-12-06 | Toffee | Dining

### Case 035

**Phrase:** I paid ₹85.50 for coffee today.

**Expected:**

- Draft count: **1**.
- ₹85.50 | 2026-12-06 | Coffee | Dining

### Case 036

**Phrase:** Today I spent ₹240.75 on lunch.

**Expected:**

- Draft count: **1**.
- ₹240.75 | 2026-12-06 | Lunch | Dining

### Case 037

**Phrase:** I paid ₹99.99 for groceries today.

**Expected:**

- Draft count: **1**.
- ₹99.99 | 2026-12-06 | Groceries | Groceries

### Case 038

**Phrase:** Today I spent ₹1,840 on groceries.

**Expected:**

- Draft count: **1**.
- ₹1840.00 | 2026-12-06 | Groceries | Groceries

### Case 039

**Phrase:** I paid ₹250.50 for a taxi today.

**Expected:**

- Draft count: **1**.
- ₹250.50 | 2026-12-06 | Taxi fare | Transport

### Case 040

**Phrase:** Today I paid ₹45.25 for tea.

**Expected:**

- Draft count: **1**.
- ₹45.25 | 2026-12-06 | Tea | Dining

## Intermediate (35 cases)

### Case 041

**Phrase:** Yesterday I spent ₹80 on coffee.

**Expected:**

- Draft count: **1**.
- ₹80.00 | 2026-12-05 | Coffee | Dining

### Case 042

**Phrase:** I paid ₹450 for groceries on 2026-12-03.

**Expected:**

- Draft count: **1**.
- ₹450.00 | 2026-12-03 | Groceries | Groceries

### Case 043

**Phrase:** On 2026-12-01 I paid ₹1,200 for internet.

**Expected:**

- Draft count: **1**.
- ₹1200.00 | 2026-12-01 | Internet bill | Bills & Utilities

### Case 044

**Phrase:** Yesterday I spent ₹250 on lunch and ₹100 on a taxi.

**Expected:**

- Draft count: **2**.
- ₹250.00 | 2026-12-05 | Lunch | Dining
- ₹100.00 | 2026-12-05 | Taxi fare | Transport

### Case 045

**Phrase:** I paid ₹450 for groceries yesterday and ₹90 for tea today.

**Expected:**

- Draft count: **2**.
- ₹450.00 | 2026-12-05 | Groceries | Groceries
- ₹90.00 | 2026-12-06 | Tea | Dining

### Case 046

**Phrase:** Today I bought coffee for ₹80 and lunch for ₹250.

**Expected:**

- Draft count: **2**.
- ₹80.00 | 2026-12-06 | Coffee | Dining
- ₹250.00 | 2026-12-06 | Lunch | Dining

### Case 047

**Phrase:** Coffee and a sandwich together cost ₹180 today.

**Expected:**

- Draft count: **1**.
- ₹180.00 | 2026-12-06 | Coffee and sandwich | Dining

### Case 048

**Phrase:** A single grocery bill for milk and bread was ₹125 today.

**Expected:**

- Draft count: **1**.
- ₹125.00 | 2026-12-06 | Milk and bread | Groceries

### Case 049

**Phrase:** Today I paid ₹100 for coffee and another ₹100 for coffee.

**Expected:**

- Draft count: **2**.
- ₹100.00 | 2026-12-06 | Coffee | Dining
- ₹100.00 | 2026-12-06 | Coffee | Dining

### Case 050

**Phrase:** I bought two movie tickets in one transaction for ₹500 today.

**Expected:**

- Draft count: **1**.
- ₹500.00 | 2026-12-06 | Movie tickets | Entertainment

### Case 051

**Phrase:** Yesterday I paid ₹500 for electricity; today I paid ₹600 for internet.

**Expected:**

- Draft count: **2**.
- ₹500.00 | 2026-12-05 | Electricity bill | Bills & Utilities
- ₹600.00 | 2026-12-06 | Internet bill | Bills & Utilities

### Case 052

**Phrase:** On 2026-12-01 I spent ₹200 on dinner and on 2026-12-02 ₹300 on groceries.

**Expected:**

- Draft count: **2**.
- ₹200.00 | 2026-12-01 | Dinner | Dining
- ₹300.00 | 2026-12-02 | Groceries | Groceries

### Case 053

**Phrase:** My coffee was 80 rupees today.

**Expected:**

- Draft count: **1**.
- ₹80.00 | 2026-12-06 | Coffee | Dining

### Case 054

**Phrase:** Today lunch cost two hundred and fifty rupees.

**Expected:**

- Draft count: **1**.
- ₹250.00 | 2026-12-06 | Lunch | Dining

### Case 055

**Phrase:** I spent one hundred and eighty rupees on coffee today.

**Expected:**

- Draft count: **1**.
- ₹180.00 | 2026-12-06 | Coffee | Dining

### Case 056

**Phrase:** Today I paid one thousand two hundred rupees for groceries.

**Expected:**

- Draft count: **1**.
- ₹1200.00 | 2026-12-06 | Groceries | Groceries

### Case 057

**Phrase:** I bought groceries for ₹1,250.50 today.

**Expected:**

- Draft count: **1**.
- ₹1250.50 | 2026-12-06 | Groceries | Groceries

### Case 058

**Phrase:** Today I paid Rs 2,400 for a flight ticket.

**Expected:**

- Draft count: **1**.
- ₹2400.00 | 2026-12-06 | Flight ticket | Travel

### Case 059

**Phrase:** I paid INR 199 for a streaming subscription today.

**Expected:**

- Draft count: **1**.
- ₹199.00 | 2026-12-06 | Streaming subscription | Subscriptions

### Case 060

**Phrase:** Today my taxi fare was ₹75.5.

**Expected:**

- Draft count: **1**.
- ₹75.50 | 2026-12-06 | Taxi fare | Transport

### Case 061

**Phrase:** I paid ₹0.50 for a toffee today.

**Expected:**

- Draft count: **1**.
- ₹0.50 | 2026-12-06 | Toffee | Dining

### Case 062

**Phrase:** Today I spent ₹50 on tea, ₹125 on lunch, and ₹700 on groceries.

**Expected:**

- Draft count: **3**.
- ₹50.00 | 2026-12-06 | Tea | Dining
- ₹125.00 | 2026-12-06 | Lunch | Dining
- ₹700.00 | 2026-12-06 | Groceries | Groceries

### Case 063

**Phrase:** Paid ₹1,200 for train travel and ₹2,800 for a hotel today.

**Expected:**

- Draft count: **2**.
- ₹1200.00 | 2026-12-06 | Train ticket | Travel
- ₹2800.00 | 2026-12-06 | Hotel room | Travel

### Case 064

**Phrase:** Today I paid ₹300 for a blood test and ₹250 for medicine.

**Expected:**

- Draft count: **2**.
- ₹300.00 | 2026-12-06 | Blood test | Healthcare
- ₹250.00 | 2026-12-06 | Medicine | Healthcare

### Case 065

**Phrase:** Yesterday I spent ₹150 on breakfast, ₹220 on lunch and ₹300 on dinner.

**Expected:**

- Draft count: **3**.
- ₹150.00 | 2026-12-05 | Breakfast | Dining
- ₹220.00 | 2026-12-05 | Lunch | Dining
- ₹300.00 | 2026-12-05 | Dinner | Dining

### Case 066

**Phrase:** Paid ₹450 at the supermarket for vegetables today.

**Expected:**

- Draft count: **1**.
- ₹450.00 | 2026-12-06 | Supermarket vegetables | Groceries

### Case 067

**Phrase:** Today I paid ₹1,100 for a dentist visit.

**Expected:**

- Draft count: **1**.
- ₹1100.00 | 2026-12-06 | Dentist visit | Healthcare

### Case 068

**Phrase:** I spent ₹750 on my water bill today.

**Expected:**

- Draft count: **1**.
- ₹750.00 | 2026-12-06 | Water bill | Bills & Utilities

### Case 069

**Phrase:** Today I spent ₹900 on a shirt and ₹600 on a pair of shoes.

**Expected:**

- Draft count: **2**.
- ₹900.00 | 2026-12-06 | Shirt | Shopping
- ₹600.00 | 2026-12-06 | Shoes | Shopping

### Case 070

**Phrase:** I paid ₹3,000 for December rent on 2026-12-01.

**Expected:**

- Draft count: **1**.
- ₹3000.00 | 2026-12-01 | December rent | Rent & Housing

### Case 071

**Phrase:** On 2026-11-30 I paid ₹299 for a music subscription.

**Expected:**

- Draft count: **1**.
- ₹299.00 | 2026-11-30 | Music subscription | Subscriptions

### Case 072

**Phrase:** Today I paid ₹89.99 for coffee and ₹129.50 for lunch.

**Expected:**

- Draft count: **2**.
- ₹89.99 | 2026-12-06 | Coffee | Dining
- ₹129.50 | 2026-12-06 | Lunch | Dining

### Case 073

**Phrase:** I paid ₹250 for a taxi to the airport today.

**Expected:**

- Draft count: **1**.
- ₹250.00 | 2026-12-06 | Airport taxi | Transport

### Case 074

**Phrase:** Today I paid ₹650 for cinema tickets and ₹200 for dinner.

**Expected:**

- Draft count: **2**.
- ₹650.00 | 2026-12-06 | Cinema tickets | Entertainment
- ₹200.00 | 2026-12-06 | Dinner | Dining

### Case 075

**Phrase:** Yesterday I paid ₹400 for groceries and today ₹400 for groceries again.

**Expected:**

- Draft count: **2**.
- ₹400.00 | 2026-12-05 | Groceries | Groceries
- ₹400.00 | 2026-12-06 | Groceries | Groceries

## Advanced (25 cases)

### Case 076

**Phrase:** Yesterday groceries were ₹1,840, and today coffee was ₹450.

**Expected:**

- Draft count: **2**.
- ₹1840.00 | 2026-12-05 | Groceries | Groceries
- ₹450.00 | 2026-12-06 | Coffee | Dining

### Case 077

**Phrase:** Today I paid ₹120 for tea, then ₹120 for tea again, and ₹250 for lunch.

**Expected:**

- Draft count: **3**.
- ₹120.00 | 2026-12-06 | Tea | Dining
- ₹120.00 | 2026-12-06 | Tea | Dining
- ₹250.00 | 2026-12-06 | Lunch | Dining

### Case 078

**Phrase:** On 2026-11-30 I spent ₹450.75 on groceries; on 2026-12-01, ₹89.50 on coffee.

**Expected:**

- Draft count: **2**.
- ₹450.75 | 2026-11-30 | Groceries | Groceries
- ₹89.50 | 2026-12-01 | Coffee | Dining

### Case 079

**Phrase:** Today I paid ₹1,999.99 for a flight, ₹850.50 for a hotel, and ₹150.25 for a taxi.

**Expected:**

- Draft count: **3**.
- ₹1999.99 | 2026-12-06 | Flight ticket | Travel
- ₹850.50 | 2026-12-06 | Hotel room | Travel
- ₹150.25 | 2026-12-06 | Taxi fare | Transport

### Case 080

**Phrase:** I spent one thousand eight hundred and forty rupees on groceries today.

**Expected:**

- Draft count: **1**.
- ₹1840.00 | 2026-12-06 | Groceries | Groceries

### Case 081

**Phrase:** Today coffee was one hundred and eighty rupees and lunch was four hundred and fifty rupees.

**Expected:**

- Draft count: **2**.
- ₹180.00 | 2026-12-06 | Coffee | Dining
- ₹450.00 | 2026-12-06 | Lunch | Dining

### Case 082

**Phrase:** I paid ₹250 for lunch, not ₹520, today.

**Expected:**

- Draft count: **1**.
- ₹250.00 | 2026-12-06 | Lunch | Dining

### Case 083

**Phrase:** Today the taxi cost ₹350; I first thought it was ₹300.

**Expected:**

- Draft count: **1**.
- ₹350.00 | 2026-12-06 | Taxi fare | Transport

### Case 084

**Phrase:** I paid ₹800 for groceries today; the bill contained milk, rice and fruit.

**Expected:**

- Draft count: **1**.
- ₹800.00 | 2026-12-06 | Grocery bill | Groceries

### Case 085

**Phrase:** Today I bought three coffees in one transaction for ₹270 total.

**Expected:**

- Draft count: **1**.
- ₹270.00 | 2026-12-06 | Three coffees | Dining

### Case 086

**Phrase:** Yesterday my taxi cost ₹120, lunch ₹250, and groceries ₹700. Today coffee cost ₹80.

**Expected:**

- Draft count: **4**.
- ₹120.00 | 2026-12-05 | Taxi fare | Transport
- ₹250.00 | 2026-12-05 | Lunch | Dining
- ₹700.00 | 2026-12-05 | Groceries | Groceries
- ₹80.00 | 2026-12-06 | Coffee | Dining

### Case 087

**Phrase:** On 2026-12-02 I paid ₹350 for medicine, and yesterday ₹600 for a doctor consultation.

**Expected:**

- Draft count: **2**.
- ₹350.00 | 2026-12-02 | Medicine | Healthcare
- ₹600.00 | 2026-12-05 | Doctor consultation | Healthcare

### Case 088

**Phrase:** I paid ₹10,050 for rent today, not ₹1,050.

**Expected:**

- Draft count: **1**.
- ₹10050.00 | 2026-12-06 | Rent | Rent & Housing

### Case 089

**Phrase:** Today I spent ₹0.25 on a toffee and ₹1.05 on tea.

**Expected:**

- Draft count: **2**.
- ₹0.25 | 2026-12-06 | Toffee | Dining
- ₹1.05 | 2026-12-06 | Tea | Dining

### Case 090

**Phrase:** I spent ₹450 on groceries on 2026-11-30 and ₹450 on groceries on 2026-12-01.

**Expected:**

- Draft count: **2**.
- ₹450.00 | 2026-11-30 | Groceries | Groceries
- ₹450.00 | 2026-12-01 | Groceries | Groceries

### Case 091

**Phrase:** My two separate taxi trips today cost ₹180 and ₹240.

**Expected:**

- Draft count: **2**.
- ₹180.00 | 2026-12-06 | Taxi fare | Transport
- ₹240.00 | 2026-12-06 | Taxi fare | Transport

### Case 092

**Phrase:** I paid ₹499 for a music subscription and ₹299 for a video subscription today.

**Expected:**

- Draft count: **2**.
- ₹499.00 | 2026-12-06 | Music subscription | Subscriptions
- ₹299.00 | 2026-12-06 | Video subscription | Subscriptions

### Case 093

**Phrase:** Today I paid ₹2,000 for hotel accommodation and ₹300 for a taxi to the hotel.

**Expected:**

- Draft count: **2**.
- ₹2000.00 | 2026-12-06 | Hotel accommodation | Travel
- ₹300.00 | 2026-12-06 | Hotel taxi | Transport

### Case 094

**Phrase:** I spent ₹1,250.50 at the supermarket today, including ₹200 for fruit and ₹150 for milk; it was one bill.

**Expected:**

- Draft count: **1**.
- ₹1250.50 | 2026-12-06 | Supermarket groceries | Groceries

### Case 095

**Phrase:** Yesterday I spent ₹200 on dinner, but today I spent ₹350 on dinner.

**Expected:**

- Draft count: **2**.
- ₹200.00 | 2026-12-05 | Dinner | Dining
- ₹350.00 | 2026-12-06 | Dinner | Dining

### Case 096

**Phrase:** I bought groceries yesterday.

**Expected:**

- Same-screen error: amount not provided; do not invent an amount.

### Case 097

**Phrase:** Today I paid for a taxi but forgot the amount.

**Expected:**

- Same-screen error: amount not provided; do not invent an amount.

### Case 098

**Phrase:** I planned to spend ₹500 on lunch, but actually paid ₹350 today.

**Expected:**

- Draft count: **1**.
- ₹350.00 | 2026-12-06 | Lunch | Dining

### Case 099

**Phrase:** Today I paid ₹160 for breakfast, ₹230 for lunch, ₹75 for a bus, and ₹500 for medicine.

**Expected:**

- Draft count: **4**.
- ₹160.00 | 2026-12-06 | Breakfast | Dining
- ₹230.00 | 2026-12-06 | Lunch | Dining
- ₹75.00 | 2026-12-06 | Bus fare | Transport
- ₹500.00 | 2026-12-06 | Medicine | Healthcare

### Case 100

**Phrase:** On 2026-12-01 I paid ₹400 for groceries; on 2026-12-03 ₹120 for tea; yesterday ₹900 for electricity.

**Expected:**

- Draft count: **3**.
- ₹400.00 | 2026-12-01 | Groceries | Groceries
- ₹120.00 | 2026-12-03 | Tea | Dining
- ₹900.00 | 2026-12-05 | Electricity bill | Bills & Utilities

## Results

| Group | Passed | Total | Accuracy | Notes |
|---|---:|---:|---:|---|
| Basic |  | 40 |  |  |
| Intermediate |  | 35 |  |  |
| Advanced |  | 25 |  |  |
| Overall |  | 100 |  |  |
