# Chapter 2 supplement: recent literature (2021–2026)

Draft for insertion into Chapter 2, before the synthesis (PDF pages 67–68). Every source below was checked on
14 November 2026 against the publisher page, PubMed Central, Europe PMC or Crossref metadata (title, authors, journal,
year, DOI). Findings are paraphrased from abstracts and full texts where accessible; quote page numbers from the final
PDFs before submission. APA 7th edition.

## 2.x Climate, disease and pharmaceutical demand

### 2.x.1 Climate and disease in the Philippines

Climate is an established driver of several infectious diseases in the Philippines. A scoping review of 69 Philippine
climate-health studies published from 2018 to 2023 found that dengue, the most studied disease, was associated with
rainfall, humidity and temperature, that leptospirosis increased with heavy rainfall and flooding, and that diarrhoea
and other enteric infections rose with high temperatures, especially among children under five (De Guzman et al.,
2025). The same review reported links between heat and non-communicable conditions, including cardiovascular disease,
chronic kidney disease and hypertension.

For dengue, the evidence is strongest for temperature. Using weekly provincial dengue cases from 2010 to 2019, Seposo
et al. (2024) attributed 72.1% of reported cases to temperature, with the largest attributable share in epidemiological
weeks 15 to 24, the warm-dry season. A causal analysis across 16 Philippine climatic regions confirmed that temperature
consistently increased dengue incidence, but found that rainfall's effect depended on the local dry-season pattern: it
reduced incidence where dry-season length varied little and increased it where it varied greatly (Cawiding et al.,
2025). Climate effects on disease are therefore real but regional and lagged, not uniform.

Rainfall and flooding drive water- and rodent-borne diseases. In a 2022–2023 Philippine case study, dengue,
leptospirosis and typhoid cases were significantly higher during monsoon weeks than outside them (Tan et al., 2025).
Leptospirosis cases rose 43.4% from January to July 2025 compared with the same period in 2024, with outbreaks
consistently following intense rainfall and flooding (Interior et al., 2025).

### 2.x.2 Disease and medicine use

If disease drives demand, medicine sales should follow disease activity. Over-the-counter drug sales have been shown to
anticipate influenza-like illness and respiratory hospitalisation surges across 510 Brazilian regions from 2022 to 2025
(Oliveira et al., 2026). Within hospitals, climate also affects prescribing: in a southern Thai tertiary hospital,
7,696 antibiotic prescriptions from 2021 to 2023 showed class-specific responses to weather, with beta-lactam use rising
20–30% within one to two biweeks of warming and tetracycline use rising 45–60% three to four biweeks after temperature
drops (Pannoi et al., 2026). In retail pharmacy data, sales grouped by ATC therapeutic class show clear seasonal patterns
(Fourkiotis & Tsadiras, 2024).

### 2.x.3 Forecasting and classifying pharmaceutical demand

Machine learning can improve pharmaceutical demand forecasts, but its advantage over simple methods is often small.
Fourkiotis and Tsadiras (2024) found XGBoost performed best on about 600,000 single-pharmacy sales records grouped by ATC
class. In a Beijing tertiary hospital, a LightGBM-Tweedie model outperformed a naive last-week forecast by only 2.2
percentage points of weighted MAPE for smooth-demand drugs and 0.9 points for erratic-demand drugs on 2024 test data (Liu
et al., 2026). Simple benchmarks therefore remain essential reference points.

For inventory classification, combining value (ABC) with demand variability (XYZ) remains effective in hospital
settings. In a public tertiary cancer hospital in northern India, an ABC–XYZ intervention covering 286 medicines reduced
average monthly stock-outs by 88.5% (p < 0.001) during a six-month 2024 pilot, while a 76.5% reduction in wastage cost
was not statistically significant (Singh et al., 2026).

### 2.x.4 Public procurement of medicines in the Philippines

The Philippine government is a large and growing buyer of medicines. Direct public procurement more than doubled from
PhP 7.8 billion in 2014 to PhP 20.1 billion in 2019; among almost 50,000 procurement records in 2019, about a third of
posted opportunities lacked descriptions sufficient for purchase, and mandated price caps were associated with longer
posting periods and more failed procurements (Abrigo et al., 2021). Institutional demand is thus shaped by procurement
rules, budgets and tender timing, not only by patient need.

### 2.x.5 Synthesis and research gap

The literature supports a chain from climate to disease to medicine demand: climate drives dengue, leptospirosis,
typhoid and enteric disease in the Philippines (Cawiding et al., 2025; De Guzman et al., 2025; Seposo et al., 2024; Tan
et al., 2025), and disease activity moves medicine use in retail and hospital settings (Oliveira et al., 2026; Pannoi et
al., 2026). This justifies collecting DOH disease and PAGASA/NASA POWER weather data and testing whether they explain
sales.

Two gaps remain. First, the disease-to-demand evidence comes from retail pharmacy sales or single-hospital dispensing,
where purchases follow patients closely. No study found for 2021–2026 examines whether the link holds for a distributor
selling mainly to government offices and hospitals, whose purchases follow procurement cycles (Abrigo et al., 2021).
Second, published accuracy gains of machine learning over simple benchmarks are often small (Liu et al., 2026), so a
distributor with limited history needs evaluation designs that compare every model against a simple reference. This
study addresses both gaps: it tests the climate–disease–demand link at brand, family and therapeutic-category level for
an institutional distributor, and it evaluates every forecasting model against a simple benchmark under pre-registered
rules.

## References

Abrigo, M. R. M., Opiniano, G. A., Tam, Z. C., Yee, S. A., & Estopace, K. M. M. (2021). *Public sector procurement of
medicines in the Philippines* (PIDS Discussion Paper Series No. 2021-44). Philippine Institute for Development Studies.
https://pidswebs.pids.gov.ph/CDN/PUBLICATIONS/pidsdps2144.pdf

Cawiding, O. R., Jeon, S., Tubera-Panes, D., de los Reyes, A. A., V, & Kim, J. K. (2025). Disentangling climate's dual
role in dengue dynamics: A multiregion causal analysis study. *Science Advances, 11*(7), eadq1901.
https://doi.org/10.1126/sciadv.adq1901

De Guzman, C., Cabaero, M. L., Lo, J. R., Loro, J., Crisostomo, M. V., Ylade, M., & Agrupis, K. A. (2025). Recent trends
in research on the health impacts of climate change in the Philippines (2018–2023): A scoping review. *Frontiers in
Climate, 7*, 1594793. https://doi.org/10.3389/fclim.2025.1594793

Fourkiotis, K. P., & Tsadiras, A. (2024). Applying machine learning and statistical forecasting methods for enhancing
pharmaceutical sales predictions. *Forecasting, 6*(1), 170–186. https://doi.org/10.3390/forecast6010010

Interior, J. S., Bigay-Iringan, K. J. J., Bondad-Delson, R. N. D., Iringan, R. A. A., Calderon, X. M. S., & Castro, A. G.
P. (2025). Leptospirosis in the Philippines: Confronting the structural roots of a recurring threat. *Pathogens, 14*(10),
963. https://doi.org/10.3390/pathogens14100963

Liu, Y., Zhou, M., Yu, J., An, Y., Nie, G., Ji, Z., & Wang, L. (2026). Optimising hospital pharmacy inventory for
high-value, intermittent-demand drugs using a machine-learning approach with LightGBM-Tweedie regression: A
single-centre, retrospective study. *BMJ Open, 16*(10), e119366. https://doi.org/10.1136/bmjopen-2026-119366

Oliveira, J. F., Cerqueira-Silva, T., Brito, P. A. N., da Silva, N. B., Fiaconne, R. L., Cunha, M. C. S. L., Cunha, G.
G., Miranda, R. B., Dias, L. M., Filho, F. M. H. S., Penna, G. O., Ramos, P. I. P., Marcilio, I., Barral-Netto, M., &
Boaventura, V. S. (2026). Anticipating influenza-like illness outbreaks via syndromic surveillance using over-the-counter
drug sales and primary health care data. *npj Digital Public Health, 1*. https://doi.org/10.1038/s44482-026-00014-w

Pannoi, T., Sawangppon, S., & Pan, W. C. (2026). Climatic determinants of antibiotic use in Southern Thailand:
Retrospective longitudinal study during 2021 to 2023. *Environmental Epidemiology, 10*(1).
https://doi.org/10.1097/ee9.0000000000000460

Seposo, X., Valenzuela, S., Apostol, G. L., Wangkay, K. A., Lao, P. E., & Enriquez, A. B. (2024). Projecting
temperature-related dengue burden in the Philippines under various socioeconomic pathway scenarios. *Frontiers in Public
Health, 12*, 1420457. https://doi.org/10.3389/fpubh.2024.1420457

Singh, S., Sharma, H., & Aggarwal, V. (2026). Optimizing drug availability and reducing wastage through ABC-XYZ
inventory management: Insights from a public tertiary cancer hospital in Northern India. *Indian Journal of
Pharmacology, 58*(4), 387–390. https://doi.org/10.4103/ijp.ijp_871_25

Tan, B., De Vera, P., Abrazaldo, J., & Ng, C. (2025). Flood-associated disease outbreaks and transmission in Southeast
Asia. *Frontiers in Microbiology, 16*, 1694246. https://doi.org/10.3389/fmicb.2025.1694246

## Verification notes

| Source | Checked via | Notes |
|---|---|---|
| Seposo et al. 2024 | Publisher full text | The paper reports both 72.1% and 72.2% for the attributable share; 72.1% (1,370,009 of 1,909,209) is used here |
| Cawiding et al. 2025 | Crossref metadata and abstract | Publisher page blocked automated access; findings from the abstract |
| De Guzman et al. 2025 | Publisher full text | Record count given as 8,346 and 8,436 in different places; not used |
| Tan et al. 2025 | PubMed Central full text | Associations by timing only; the authors do not claim causation |
| Interior et al. 2025 | PubMed Central | 43.4% (abstract says 43.45%) |
| Oliveira et al. 2026 | Crossref metadata | Findings (510 regions, 2022–2025) from the search abstract; confirm in full text |
| Pannoi et al. 2026 | Europe PMC abstract | An earlier search snippet suggested the full text questions tetracycline seasonality; cite the abstract figures with care |
| Fourkiotis & Tsadiras 2024 | Crossref abstract | |
| Liu et al. 2026 | PubMed Central full text | |
| Singh et al. 2026 | PubMed Central | |
| Abrigo et al. 2021 | PIDS PDF | Discussion paper: unreviewed, as the series itself states |

Not yet verified and not used in the text above: the Rwanda NCD random-forest study, the Lancet Planetary Health heat
and kidney study, the extreme-heat and diabetes systematic review, and the IHME and CPBRD burden profiles (listed in
`rrl_sources_2021_2026.md`).
