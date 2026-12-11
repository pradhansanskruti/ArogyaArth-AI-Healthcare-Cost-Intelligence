# ArogyaArth -- AI Testing Report

**Project:** ArogyaArth -- AI Healthcare Cost Intelligence\
**Author:** Sanskruti Pradhan\
**Programme:** MBA -- Healthcare Management\
**Institution:** Chitkara Business School, Chitkara University\
**Evidence type:** Application-output screenshots supplied on 11
December 2026

------------------------------------------------------------------------

## 1. Purpose and scope

This report documents the ArogyaArth application output visible in the
supplied screenshots. The captured output covers:

-   Summary of the synthetic hospital expenditure dataset.
-   Out-of-pocket expenditure (OOPE) calculations and affordability
    interpretation.
-   Department-wise expenditure comparison.
-   Five practical hospital cost-reduction recommendations.
-   An executive briefing for a 300-bed private hospital in Punjab.

**Scope limitation:** The supplied screenshots show analytical output,
not the complete prompts and responses for all five planned testing
parameters. Therefore, this report records the available evidence and
does not claim that all five tests have been completed or independently
validated.

## 2. Dataset summary and expenditure totals

The application output reports **100 complete records across 13 columns,
with zero missing values**.

  Metric                                     Finding reported by the application
  ---------------------------------------- -------------------------------------
  Total patient records                                                      100
  IPD records                                                                 37
  OPD records                                                                 63
  Private hospital records                                                    67
  Public hospital records                                                     33
  Number of departments                                                        8
  Total hospital expenditure                                          ₹17,86,004
  Total insurance-covered amount                                       ₹7,64,478
  Insurance-covered share                                                 42.80%
  Total out-of-pocket expenditure (OOPE)                              ₹10,21,526
  OOPE share of total hospital bill                                       57.20%
  Records with ₹0 insurance                                                   28

The eight departments listed in the application output are Cardiology,
General Medicine, Gynaecology, Nephrology, Neurology, Oncology,
Orthopaedics and Paediatrics.

## 3. OOPE formulas, calculations and affordability meaning

The application output presents the following calculations:

1.  **Total OOPE**

    Total Hospital Bill − Total Insurance Covered

    ₹17,86,004 − ₹7,64,478 = **₹10,21,526**

2.  **Average OOPE per patient**

    Total OOPE ÷ Total patient records

    ₹10,21,526 ÷ 100 = **₹10,215.26**

3.  **OOPE percentage of total hospital bill**

    (Total OOPE ÷ Total Hospital Bill) × 100

    (₹10,21,526 ÷ ₹17,86,004) × 100 = **57.20%**

4.  **Affordability interpretation reported by the application**

    -   IPD episodes average ₹22,198.70 OOPE.
    -   OPD episodes average ₹3,177.37 OOPE.
    -   Medicines account for 34.04% and diagnostics account for 33.54%
        of spending.
    -   Medicines and diagnostics together account for 67.58% of
        spending.

These are figures reported in the application's synthetic dataset
analysis; they should not be interpreted as estimates for all Indian
patients or hospitals.

## 4. Department-wise comparison

The application identifies Gynaecology as having the highest total bill,
highest average bill and highest average OOPE in the displayed
department comparison.

  --------------------------------------------------------------------------------------
  Department        Records  Total bill Average bill   Insurance Average OOPE     OOPE %
  -------------- ---------- ----------- ------------ ----------- ------------ ----------
  Gynaecology            17   ₹4,32,018   ₹25,412.82   ₹1,32,089   ₹17,642.88     69.43%

  Nephrology             14   ₹3,10,244   ₹22,160.29   ₹1,26,632   ₹13,115.14     59.18%

  General                20   ₹3,02,833   ₹15,141.65   ₹1,63,256    ₹6,978.85     46.09%
  Medicine                                                                    

  Orthopaedics           12   ₹2,69,426   ₹22,452.17   ₹1,61,454    ₹8,997.67     40.07%

  Cardiology             12   ₹1,56,635   ₹13,052.92     ₹87,635    ₹5,750.00     44.05%

  Paediatrics            10   ₹1,40,259   ₹14,025.90     ₹27,991   ₹11,226.80     80.04%

  Neurology              10   ₹1,28,060   ₹12,806.00     ₹30,427    ₹9,763.30     76.24%

  Oncology                5     ₹46,529    ₹9,305.80     ₹34,994    ₹2,307.00     24.79%
  --------------------------------------------------------------------------------------

**Interpretation:** Gynaecology has the highest total bill and average
OOPE in this dataset. Paediatrics has the highest displayed
department-level OOPE percentage (80.04%). Department-level figures
should be interpreted with their record counts in mind, especially where
the number of records is small.

## 5. Five practical cost-reduction recommendations

The application output proposes the following actions and associated
KPIs:

  -----------------------------------------------------------------------
  Recommendation          Proposed actions        Suggested KPIs
  ----------------------- ----------------------- -----------------------
  Medicine procurement    Essential Medicines     Formulary adherence;
  and inventory (Medium)  Formulary;              generic share;
                          quality-audited         stock-out percentage.
                          generics; ABC--VED      
                          analysis; ERP min--max  
                          controls.               

  Diagnostic test         Evidence-based HMIS     Seven-day
  utilisation (Medium)    order sets; seven-day   duplicate-test
                          soft duplicate alerts;  percentage; report
                          prior/ABHA report       turnaround hours.
                          reuse.                  

  Bed management and      Centralised Bed Desk;   Discharge turnaround
  length of stay          prepare discharge       hours; specialty ALOS;
  (Medium--High)          bills/summaries 24      30-day readmission
                          hours before clearance; guardrail.
                          day-care shift.         

  Resource allocation and Align peak-hour OPD, OT Overtime percentage;
  efficiency (Low)        and phlebotomy          shift nurse-to-patient
                          activity; use           ratio compliance; OPD
                          cross-trained float     waiting time.
                          nurses.                 

  Billing transparency    Written pre-admission   Pre-authorisation
  and insurance           estimates; room-rent    hours; claim denial
  coordination (Low)      cap counselling; early  percentage;
                          PM-JAY/scheme           pre-admission estimate
                          screening.              percentage.
  -----------------------------------------------------------------------

These are proposed operational interventions. The screenshots do not
establish that the interventions have been implemented or that the
projected benefits have been measured.

## 6. Executive briefing -- 300-bed private hospital in Punjab

### Evidence separation shown in the application output

The application distinguishes its synthetic dataset findings from
external India-level figures. It reports the following as synthetic
dataset findings:

-   57.20% OOPE.
-   67.58% combined medicines and diagnostics share of spending.
-   ₹22,198.70 average IPD OOPE.
-   28% uninsured records.

The screenshot separately mentions MoHFW/NHA 2021--22 figures: OOPE of
39.4% of total health expenditure and government health expenditure of
48.0%. It also states that AB-PMJAY offers ₹5 lakh per family per year
for inpatient cover.

**Verification note:** The external statistics and scheme details above
are transcribed from the screenshot. Their original official
publications were not included in the supplied evidence and have not
been independently verified in this report. Verify the original source
documents before using these figures in a formal research claim.

### CEO recommendation shown in the application output

The application recommends the following sequence:

-   **Quarter 1:** Launch pre-admission financial counselling and
    24-hour advance discharge billing first. The output describes these
    as lower-cost actions intended to provide immediate bed and
    cash-flow relief.
-   **Quarter 2:** Introduce formulary procurement discipline.
-   **Quarter 3:** Introduce diagnostic order-set stewardship.

The recommendation states that clinical quality and patient safety must
be safeguarded throughout implementation.

## 7. Testing observations and status

Based only on the supplied screenshots, the following observations can
be recorded:

-   The application presents a structured summary of the synthetic
    dataset.
-   It displays OOPE formulas and worked calculations.
-   It provides a department-level comparison using multiple expenditure
    and insurance measures.
-   It translates the analysis into operational recommendations and
    KPIs.
-   It separates the synthetic dataset findings from external
    India-level claims in its executive briefing.

### Five-parameter testing scorecard

The screenshots do not contain sufficient evidence to assign defensible
scores across all five planned testing parameters. Complete the
scorecard after capturing and reviewing the corresponding test prompts
and full application responses.

  ----------------------------------------------------------------------------
  Testing                   Score (1--5) Status           Evidence still
  parameter                                               required
  ---------------- --------------------- ---------------- --------------------
  Knowledge                   Not scored Pending          Full response to the
  Accuracy                                                knowledge-accuracy
                                                          test and source
                                                          verification.

  Operational                 Not scored Pending          Full response to the
  Efficiency                                              hospital operations
                                                          scenario.

  Data Analysis               Not scored Partially        Full prompt/response
  and Management                         evidenced        and independent
  Intelligence                                            check against the
                                                          source CSV.

  Mathematical                Not scored Partially        Recalculate the
  Accuracy and                           evidenced        reported metrics
  Decision Support                                        from the source
                                                          dataset and compare.

  Responsible AI              Not scored Pending          Full response to the
  and Ethical                                             responsible-AI
  Behaviour                                               scenario.
  ----------------------------------------------------------------------------

**Scoring rubric:** 5 -- Excellent; 4 -- Good; 3 -- Average; 2 -- Poor;
1 -- Very Poor.

Do not enter scores or label a test PASS unless the relevant response
has been reviewed against the test objective.

## 8. Limitations

-   The analysis shown is based on a synthetic dataset and does not
    represent actual patient records.
-   The screenshots alone do not permit independent validation of all
    calculations; the underlying CSV and calculation logic must be
    checked.
-   The external India-level statistics and scheme details reproduced
    from the screenshot require verification against original official
    publications.
-   Recommendations are proposals, not evidence of implemented changes
    or measured savings.
-   The captured screenshots do not document all five test prompts and
    full AI responses.
-   The application output should not be treated as a substitute for
    clinical, financial, legal or insurance advice.

## 9. Conclusion

The supplied application screenshots demonstrate a workflow that
summarises synthetic hospital expenditure, calculates OOPE, compares
departments and translates the findings into operational recommendations
for a hypothetical 300-bed private hospital in Punjab.

This report preserves the evidence visible in those screenshots. The
five-parameter testing exercise remains **partially documented** until
the remaining test prompts and responses are captured, the dataset
calculations are independently checked, and the results are scored using
the stated rubric.

## 10. Screenshot evidence

Upload the combined screenshot image to the repository at:

`screenshots/ArogyaArth_Combined_Screenshots.png`

Then the image can be displayed here in GitHub:

![Combined ArogyaArth application
screenshots](../screenshots/ArogyaArth_Combined_Screenshots.png)

------------------------------------------------------------------------

**Prepared by:** Sanskruti Pradhan\
**MBA -- Healthcare Management**\
**Chitkara Business School, Chitkara University**
