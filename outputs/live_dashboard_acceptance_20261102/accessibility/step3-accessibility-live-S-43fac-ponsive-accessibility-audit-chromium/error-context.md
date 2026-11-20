# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: step3-accessibility-live.spec.ts >> Step 3 current nine-page responsive accessibility audit
- Location: e2e\step3-accessibility-live.spec.ts:7:1

# Error details

```
Error: overview automated WCAG violations at 1440

expect(received).toEqual(expected) // deep equality

- Expected  -  1
+ Received  + 16

- Array []
+ Array [
+   Object {
+     "help": "<dl> elements must only directly contain properly-ordered <dt> and <dd> groups, <script>, <template> or <div> elements",
+     "id": "definition-list",
+     "impact": "serious",
+     "nodes": Array [
+       Object {
+         "summary": "Fix all of the following:
+   dl element has direct children that are not allowed: div > [role=status]",
+         "target": Array [
+           "section[data-analytics-tab=\"overview\"] > .analytics-output-hub__readings",
+         ],
+       },
+     ],
+   },
+ ]
```

```
Error: revenue automated WCAG violations at 1440

expect(received).toEqual(expected) // deep equality

- Expected  -  1
+ Received  + 16

- Array []
+ Array [
+   Object {
+     "help": "<dl> elements must only directly contain properly-ordered <dt> and <dd> groups, <script>, <template> or <div> elements",
+     "id": "definition-list",
+     "impact": "serious",
+     "nodes": Array [
+       Object {
+         "summary": "Fix all of the following:
+   dl element has direct children that are not allowed: div > [role=status]",
+         "target": Array [
+           "section[data-analytics-tab=\"revenue\"] > .analytics-output-hub__readings",
+         ],
+       },
+     ],
+   },
+ ]
```

```
Error: products automated WCAG violations at 1440

expect(received).toEqual(expected) // deep equality

- Expected  -  1
+ Received  + 16

- Array []
+ Array [
+   Object {
+     "help": "<dl> elements must only directly contain properly-ordered <dt> and <dd> groups, <script>, <template> or <div> elements",
+     "id": "definition-list",
+     "impact": "serious",
+     "nodes": Array [
+       Object {
+         "summary": "Fix all of the following:
+   dl element has direct children that are not allowed: div > [role=status]",
+         "target": Array [
+           "section[data-analytics-tab=\"products\"] > .analytics-output-hub__readings",
+         ],
+       },
+     ],
+   },
+ ]
```

```
Error: territory automated WCAG violations at 1440

expect(received).toEqual(expected) // deep equality

- Expected  -  1
+ Received  + 16

- Array []
+ Array [
+   Object {
+     "help": "<dl> elements must only directly contain properly-ordered <dt> and <dd> groups, <script>, <template> or <div> elements",
+     "id": "definition-list",
+     "impact": "serious",
+     "nodes": Array [
+       Object {
+         "summary": "Fix all of the following:
+   dl element has direct children that are not allowed: div > [role=status]",
+         "target": Array [
+           "section[data-analytics-tab=\"territory\"] > .analytics-output-hub__readings",
+         ],
+       },
+     ],
+   },
+ ]
```

```
Error: forecast automated WCAG violations at 1440

expect(received).toEqual(expected) // deep equality

- Expected  -  1
+ Received  + 16

- Array []
+ Array [
+   Object {
+     "help": "<dl> elements must only directly contain properly-ordered <dt> and <dd> groups, <script>, <template> or <div> elements",
+     "id": "definition-list",
+     "impact": "serious",
+     "nodes": Array [
+       Object {
+         "summary": "Fix all of the following:
+   dl element has direct children that are not allowed: div > [role=status]",
+         "target": Array [
+           "section[data-analytics-tab=\"forecast\"] > .analytics-output-hub__readings",
+         ],
+       },
+     ],
+   },
+ ]
```

```
Error: inventory automated WCAG violations at 1440

expect(received).toEqual(expected) // deep equality

- Expected  -  1
+ Received  + 16

- Array []
+ Array [
+   Object {
+     "help": "<dl> elements must only directly contain properly-ordered <dt> and <dd> groups, <script>, <template> or <div> elements",
+     "id": "definition-list",
+     "impact": "serious",
+     "nodes": Array [
+       Object {
+         "summary": "Fix all of the following:
+   dl element has direct children that are not allowed: div > [role=status]",
+         "target": Array [
+           "section[data-analytics-tab=\"inventory\"] > .analytics-output-hub__readings",
+         ],
+       },
+     ],
+   },
+ ]
```

```
Error: data automated WCAG violations at 1440

expect(received).toEqual(expected) // deep equality

- Expected  -  1
+ Received  + 16

- Array []
+ Array [
+   Object {
+     "help": "<dl> elements must only directly contain properly-ordered <dt> and <dd> groups, <script>, <template> or <div> elements",
+     "id": "definition-list",
+     "impact": "serious",
+     "nodes": Array [
+       Object {
+         "summary": "Fix all of the following:
+   dl element has direct children that are not allowed: div > [role=status]",
+         "target": Array [
+           "section[data-analytics-tab=\"data\"] > .analytics-output-hub__readings",
+         ],
+       },
+     ],
+   },
+ ]
```

```
Error: sales-data automated WCAG violations at 1440

expect(received).toEqual(expected) // deep equality

- Expected  -  1
+ Received  + 16

- Array []
+ Array [
+   Object {
+     "help": "<dl> elements must only directly contain properly-ordered <dt> and <dd> groups, <script>, <template> or <div> elements",
+     "id": "definition-list",
+     "impact": "serious",
+     "nodes": Array [
+       Object {
+         "summary": "Fix all of the following:
+   dl element has direct children that are not allowed: div > [role=status]",
+         "target": Array [
+           "section[data-analytics-tab=\"sales-data\"] > .analytics-output-hub__readings",
+         ],
+       },
+     ],
+   },
+ ]
```

```
Error: weather-validation automated WCAG violations at 1440

expect(received).toEqual(expected) // deep equality

- Expected  -  1
+ Received  + 16

- Array []
+ Array [
+   Object {
+     "help": "<dl> elements must only directly contain properly-ordered <dt> and <dd> groups, <script>, <template> or <div> elements",
+     "id": "definition-list",
+     "impact": "serious",
+     "nodes": Array [
+       Object {
+         "summary": "Fix all of the following:
+   dl element has direct children that are not allowed: div > [role=status]",
+         "target": Array [
+           "section[data-analytics-tab=\"weather-validation\"] > .analytics-output-hub__readings",
+         ],
+       },
+     ],
+   },
+ ]
```

```
Error: overview automated WCAG violations at 824

expect(received).toEqual(expected) // deep equality

- Expected  -  1
+ Received  + 16

- Array []
+ Array [
+   Object {
+     "help": "<dl> elements must only directly contain properly-ordered <dt> and <dd> groups, <script>, <template> or <div> elements",
+     "id": "definition-list",
+     "impact": "serious",
+     "nodes": Array [
+       Object {
+         "summary": "Fix all of the following:
+   dl element has direct children that are not allowed: div > [role=status]",
+         "target": Array [
+           "section[data-analytics-tab=\"overview\"] > .analytics-output-hub__readings",
+         ],
+       },
+     ],
+   },
+ ]
```

```
Error: revenue automated WCAG violations at 824

expect(received).toEqual(expected) // deep equality

- Expected  -  1
+ Received  + 16

- Array []
+ Array [
+   Object {
+     "help": "<dl> elements must only directly contain properly-ordered <dt> and <dd> groups, <script>, <template> or <div> elements",
+     "id": "definition-list",
+     "impact": "serious",
+     "nodes": Array [
+       Object {
+         "summary": "Fix all of the following:
+   dl element has direct children that are not allowed: div > [role=status]",
+         "target": Array [
+           "section[data-analytics-tab=\"revenue\"] > .analytics-output-hub__readings",
+         ],
+       },
+     ],
+   },
+ ]
```

```
Error: products automated WCAG violations at 824

expect(received).toEqual(expected) // deep equality

- Expected  -  1
+ Received  + 16

- Array []
+ Array [
+   Object {
+     "help": "<dl> elements must only directly contain properly-ordered <dt> and <dd> groups, <script>, <template> or <div> elements",
+     "id": "definition-list",
+     "impact": "serious",
+     "nodes": Array [
+       Object {
+         "summary": "Fix all of the following:
+   dl element has direct children that are not allowed: div > [role=status]",
+         "target": Array [
+           "section[data-analytics-tab=\"products\"] > .analytics-output-hub__readings",
+         ],
+       },
+     ],
+   },
+ ]
```

```
Error: territory automated WCAG violations at 824

expect(received).toEqual(expected) // deep equality

- Expected  -  1
+ Received  + 16

- Array []
+ Array [
+   Object {
+     "help": "<dl> elements must only directly contain properly-ordered <dt> and <dd> groups, <script>, <template> or <div> elements",
+     "id": "definition-list",
+     "impact": "serious",
+     "nodes": Array [
+       Object {
+         "summary": "Fix all of the following:
+   dl element has direct children that are not allowed: div > [role=status]",
+         "target": Array [
+           "section[data-analytics-tab=\"territory\"] > .analytics-output-hub__readings",
+         ],
+       },
+     ],
+   },
+ ]
```

```
Error: forecast automated WCAG violations at 824

expect(received).toEqual(expected) // deep equality

- Expected  -  1
+ Received  + 16

- Array []
+ Array [
+   Object {
+     "help": "<dl> elements must only directly contain properly-ordered <dt> and <dd> groups, <script>, <template> or <div> elements",
+     "id": "definition-list",
+     "impact": "serious",
+     "nodes": Array [
+       Object {
+         "summary": "Fix all of the following:
+   dl element has direct children that are not allowed: div > [role=status]",
+         "target": Array [
+           "section[data-analytics-tab=\"forecast\"] > .analytics-output-hub__readings",
+         ],
+       },
+     ],
+   },
+ ]
```

```
Error: inventory automated WCAG violations at 824

expect(received).toEqual(expected) // deep equality

- Expected  -  1
+ Received  + 16

- Array []
+ Array [
+   Object {
+     "help": "<dl> elements must only directly contain properly-ordered <dt> and <dd> groups, <script>, <template> or <div> elements",
+     "id": "definition-list",
+     "impact": "serious",
+     "nodes": Array [
+       Object {
+         "summary": "Fix all of the following:
+   dl element has direct children that are not allowed: div > [role=status]",
+         "target": Array [
+           "section[data-analytics-tab=\"inventory\"] > .analytics-output-hub__readings",
+         ],
+       },
+     ],
+   },
+ ]
```

```
Error: data automated WCAG violations at 824

expect(received).toEqual(expected) // deep equality

- Expected  -  1
+ Received  + 16

- Array []
+ Array [
+   Object {
+     "help": "<dl> elements must only directly contain properly-ordered <dt> and <dd> groups, <script>, <template> or <div> elements",
+     "id": "definition-list",
+     "impact": "serious",
+     "nodes": Array [
+       Object {
+         "summary": "Fix all of the following:
+   dl element has direct children that are not allowed: div > [role=status]",
+         "target": Array [
+           "section[data-analytics-tab=\"data\"] > .analytics-output-hub__readings",
+         ],
+       },
+     ],
+   },
+ ]
```

```
Error: sales-data automated WCAG violations at 824

expect(received).toEqual(expected) // deep equality

- Expected  -  1
+ Received  + 16

- Array []
+ Array [
+   Object {
+     "help": "<dl> elements must only directly contain properly-ordered <dt> and <dd> groups, <script>, <template> or <div> elements",
+     "id": "definition-list",
+     "impact": "serious",
+     "nodes": Array [
+       Object {
+         "summary": "Fix all of the following:
+   dl element has direct children that are not allowed: div > [role=status]",
+         "target": Array [
+           "section[data-analytics-tab=\"sales-data\"] > .analytics-output-hub__readings",
+         ],
+       },
+     ],
+   },
+ ]
```

```
Error: weather-validation automated WCAG violations at 824

expect(received).toEqual(expected) // deep equality

- Expected  -  1
+ Received  + 16

- Array []
+ Array [
+   Object {
+     "help": "<dl> elements must only directly contain properly-ordered <dt> and <dd> groups, <script>, <template> or <div> elements",
+     "id": "definition-list",
+     "impact": "serious",
+     "nodes": Array [
+       Object {
+         "summary": "Fix all of the following:
+   dl element has direct children that are not allowed: div > [role=status]",
+         "target": Array [
+           "section[data-analytics-tab=\"weather-validation\"] > .analytics-output-hub__readings",
+         ],
+       },
+     ],
+   },
+ ]
```

```
Error: overview automated WCAG violations at 390

expect(received).toEqual(expected) // deep equality

- Expected  -  1
+ Received  + 16

- Array []
+ Array [
+   Object {
+     "help": "<dl> elements must only directly contain properly-ordered <dt> and <dd> groups, <script>, <template> or <div> elements",
+     "id": "definition-list",
+     "impact": "serious",
+     "nodes": Array [
+       Object {
+         "summary": "Fix all of the following:
+   dl element has direct children that are not allowed: div > [role=status]",
+         "target": Array [
+           "section[data-analytics-tab=\"overview\"] > .analytics-output-hub__readings",
+         ],
+       },
+     ],
+   },
+ ]
```

```
Error: revenue automated WCAG violations at 390

expect(received).toEqual(expected) // deep equality

- Expected  -  1
+ Received  + 16

- Array []
+ Array [
+   Object {
+     "help": "<dl> elements must only directly contain properly-ordered <dt> and <dd> groups, <script>, <template> or <div> elements",
+     "id": "definition-list",
+     "impact": "serious",
+     "nodes": Array [
+       Object {
+         "summary": "Fix all of the following:
+   dl element has direct children that are not allowed: div > [role=status]",
+         "target": Array [
+           "section[data-analytics-tab=\"revenue\"] > .analytics-output-hub__readings",
+         ],
+       },
+     ],
+   },
+ ]
```

```
Error: products automated WCAG violations at 390

expect(received).toEqual(expected) // deep equality

- Expected  -  1
+ Received  + 16

- Array []
+ Array [
+   Object {
+     "help": "<dl> elements must only directly contain properly-ordered <dt> and <dd> groups, <script>, <template> or <div> elements",
+     "id": "definition-list",
+     "impact": "serious",
+     "nodes": Array [
+       Object {
+         "summary": "Fix all of the following:
+   dl element has direct children that are not allowed: div > [role=status]",
+         "target": Array [
+           "section[data-analytics-tab=\"products\"] > .analytics-output-hub__readings",
+         ],
+       },
+     ],
+   },
+ ]
```

```
Error: territory automated WCAG violations at 390

expect(received).toEqual(expected) // deep equality

- Expected  -  1
+ Received  + 16

- Array []
+ Array [
+   Object {
+     "help": "<dl> elements must only directly contain properly-ordered <dt> and <dd> groups, <script>, <template> or <div> elements",
+     "id": "definition-list",
+     "impact": "serious",
+     "nodes": Array [
+       Object {
+         "summary": "Fix all of the following:
+   dl element has direct children that are not allowed: div > [role=status]",
+         "target": Array [
+           "section[data-analytics-tab=\"territory\"] > .analytics-output-hub__readings",
+         ],
+       },
+     ],
+   },
+ ]
```

```
Error: forecast automated WCAG violations at 390

expect(received).toEqual(expected) // deep equality

- Expected  -   1
+ Received  + 156

- Array []
+ Array [
+   Object {
+     "help": "Elements must meet minimum color contrast ratio thresholds",
+     "id": "color-contrast",
+     "impact": "serious",
+     "nodes": Array [
+       Object {
+         "summary": "Fix any of the following:
+   Element has insufficient color contrast of 4.46 (foreground color: #567385, background color: #eaf3f8, font size: 9.0pt (12px), font weight: bold). Expected contrast ratio of 4.5:1",
+         "target": Array [
+           "table[data-tournament-points=\"\"] > thead > tr > th[scope=\"col\"]:nth-child(1)",
+         ],
+       },
+       Object {
+         "summary": "Fix any of the following:
+   Element has insufficient color contrast of 4.46 (foreground color: #567385, background color: #eaf3f8, font size: 9.0pt (12px), font weight: bold). Expected contrast ratio of 4.5:1",
+         "target": Array [
+           "table[data-tournament-points=\"\"] > thead > tr > th[scope=\"col\"]:nth-child(2)",
+         ],
+       },
+       Object {
+         "summary": "Fix any of the following:
+   Element has insufficient color contrast of 4.46 (foreground color: #567385, background color: #eaf3f8, font size: 9.0pt (12px), font weight: bold). Expected contrast ratio of 4.5:1",
+         "target": Array [
+           "table[data-tournament-points=\"\"] > thead > tr > th[scope=\"col\"]:nth-child(3)",
+         ],
+       },
+       Object {
+         "summary": "Fix any of the following:
+   Element has insufficient color contrast of 4.46 (foreground color: #567385, background color: #eaf3f8, font size: 9.0pt (12px), font weight: bold). Expected contrast ratio of 4.5:1",
+         "target": Array [
+           "table[data-tournament-points=\"\"] > thead > tr > th[scope=\"col\"]:nth-child(4)",
+         ],
+       },
+       Object {
+         "summary": "Fix any of the following:
+   Element has insufficient color contrast of 4.46 (foreground color: #567385, background color: #eaf3f8, font size: 9.0pt (12px), font weight: bold). Expected contrast ratio of 4.5:1",
+         "target": Array [
+           "table[data-tournament-points=\"\"] > thead > tr > th[scope=\"col\"]:nth-child(5)",
+         ],
+       },
+       Object {
+         "summary": "Fix any of the following:
+   Element has insufficient color contrast of 4.46 (foreground color: #567385, background color: #eaf3f8, font size: 9.0pt (12px), font weight: bold). Expected contrast ratio of 4.5:1",
+         "target": Array [
+           "table[data-regional-php-points=\"\"] > thead > tr > th[scope=\"col\"]:nth-child(1)",
+         ],
+       },
+       Object {
+         "summary": "Fix any of the following:
+   Element has insufficient color contrast of 4.46 (foreground color: #567385, background color: #eaf3f8, font size: 9.0pt (12px), font weight: bold). Expected contrast ratio of 4.5:1",
+         "target": Array [
+           "table[data-regional-php-points=\"\"] > thead > tr > th[scope=\"col\"]:nth-child(2)",
+         ],
+       },
+       Object {
+         "summary": "Fix any of the following:
+   Element has insufficient color contrast of 4.46 (foreground color: #567385, background color: #eaf3f8, font size: 9.0pt (12px), font weight: bold). Expected contrast ratio of 4.5:1",
+         "target": Array [
+           "table[data-regional-php-points=\"\"] > thead > tr > th[scope=\"col\"]:nth-child(3)",
+         ],
+       },
+       Object {
+         "summary": "Fix any of the following:
+   Element has insufficient color contrast of 4.46 (foreground color: #567385, background color: #eaf3f8, font size: 9.0pt (12px), font weight: bold). Expected contrast ratio of 4.5:1",
+         "target": Array [
+           "table[data-regional-php-points=\"\"] > thead > tr > th[scope=\"col\"]:nth-child(4)",
+         ],
+       },
+       Object {
+         "summary": "Fix any of the following:
+   Element has insufficient color contrast of 4.46 (foreground color: #567385, background color: #eaf3f8, font size: 9.0pt (12px), font weight: bold). Expected contrast ratio of 4.5:1",
+         "target": Array [
+           "table[data-regional-php-points=\"\"] > thead > tr > th[scope=\"col\"]:nth-child(5)",
+         ],
+       },
+       Object {
+         "summary": "Fix any of the following:
+   Element has insufficient color contrast of 4.46 (foreground color: #567385, background color: #eaf3f8, font size: 9.0pt (12px), font weight: bold). Expected contrast ratio of 4.5:1",
+         "target": Array [
+           "#unitResearchMetrics > thead > tr > th[scope=\"col\"]:nth-child(1)",
+         ],
+       },
+       Object {
+         "summary": "Fix any of the following:
+   Element has insufficient color contrast of 4.46 (foreground color: #567385, background color: #eaf3f8, font size: 9.0pt (12px), font weight: bold). Expected contrast ratio of 4.5:1",
+         "target": Array [
+           "#unitResearchMetrics > thead > tr > th[scope=\"col\"]:nth-child(2)",
+         ],
+       },
+       Object {
+         "summary": "Fix any of the following:
+   Element has insufficient color contrast of 4.46 (foreground color: #567385, background color: #eaf3f8, font size: 9.0pt (12px), font weight: bold). Expected contrast ratio of 4.5:1",
+         "target": Array [
+           "#unitResearchMetrics > thead > tr > th[scope=\"col\"]:nth-child(3)",
+         ],
+       },
+       Object {
+         "summary": "Fix any of the following:
+   Element has insufficient color contrast of 4.46 (foreground color: #567385, background color: #eaf3f8, font size: 7.5pt (10px), font weight: bold). Expected contrast ratio of 4.5:1",
+         "target": Array [
+           "#forecastEstimateTable > thead > tr > th:nth-child(1)",
+         ],
+       },
+       Object {
+         "summary": "Fix any of the following:
+   Element has insufficient color contrast of 4.46 (foreground color: #567385, background color: #eaf3f8, font size: 7.5pt (10px), font weight: bold). Expected contrast ratio of 4.5:1",
+         "target": Array [
+           "#forecastEstimateTable > thead > tr > th:nth-child(2)",
+         ],
+       },
+       Object {
+         "summary": "Fix any of the following:
+   Element has insufficient color contrast of 4.46 (foreground color: #567385, background color: #eaf3f8, font size: 7.5pt (10px), font weight: bold). Expected contrast ratio of 4.5:1",
+         "target": Array [
+           "#forecastEstimateTable > thead > tr > th:nth-child(3)",
+         ],
+       },
+       Object {
+         "summary": "Fix any of the following:
+   Element has insufficient color contrast of 4.46 (foreground color: #567385, background color: #eaf3f8, font size: 7.5pt (10px), font weight: bold). Expected contrast ratio of 4.5:1",
+         "target": Array [
+           "#forecastEstimateTable > tbody > tr:nth-child(1) > th[scope=\"row\"]",
+         ],
+       },
+       Object {
+         "summary": "Fix any of the following:
+   Element has insufficient color contrast of 4.46 (foreground color: #567385, background color: #eaf3f8, font size: 7.5pt (10px), font weight: bold). Expected contrast ratio of 4.5:1",
+         "target": Array [
+           "#forecastEstimateTable > tbody > tr:nth-child(2) > th[scope=\"row\"]",
+         ],
+       },
+       Object {
+         "summary": "Fix any of the following:
+   Element has insufficient color contrast of 4.46 (foreground color: #567385, background color: #eaf3f8, font size: 7.5pt (10px), font weight: bold). Expected contrast ratio of 4.5:1",
+         "target": Array [
+           "#forecastEstimateTable > tbody > tr:nth-child(3) > th[scope=\"row\"]",
+         ],
+       },
+     ],
+   },
+   Object {
+     "help": "<dl> elements must only directly contain properly-ordered <dt> and <dd> groups, <script>, <template> or <div> elements",
+     "id": "definition-list",
+     "impact": "serious",
+     "nodes": Array [
+       Object {
+         "summary": "Fix all of the following:
+   dl element has direct children that are not allowed: div > [role=status]",
+         "target": Array [
+           "section[data-analytics-tab=\"forecast\"] > .analytics-output-hub__readings",
+         ],
+       },
+     ],
+   },
+ ]
```

```
Error: inventory automated WCAG violations at 390

expect(received).toEqual(expected) // deep equality

- Expected  -  1
+ Received  + 16

- Array []
+ Array [
+   Object {
+     "help": "<dl> elements must only directly contain properly-ordered <dt> and <dd> groups, <script>, <template> or <div> elements",
+     "id": "definition-list",
+     "impact": "serious",
+     "nodes": Array [
+       Object {
+         "summary": "Fix all of the following:
+   dl element has direct children that are not allowed: div > [role=status]",
+         "target": Array [
+           "section[data-analytics-tab=\"inventory\"] > .analytics-output-hub__readings",
+         ],
+       },
+     ],
+   },
+ ]
```

```
Error: data automated WCAG violations at 390

expect(received).toEqual(expected) // deep equality

- Expected  -  1
+ Received  + 16

- Array []
+ Array [
+   Object {
+     "help": "<dl> elements must only directly contain properly-ordered <dt> and <dd> groups, <script>, <template> or <div> elements",
+     "id": "definition-list",
+     "impact": "serious",
+     "nodes": Array [
+       Object {
+         "summary": "Fix all of the following:
+   dl element has direct children that are not allowed: div > [role=status]",
+         "target": Array [
+           "section[data-analytics-tab=\"data\"] > .analytics-output-hub__readings",
+         ],
+       },
+     ],
+   },
+ ]
```

```
Error: sales-data automated WCAG violations at 390

expect(received).toEqual(expected) // deep equality

- Expected  -  1
+ Received  + 16

- Array []
+ Array [
+   Object {
+     "help": "<dl> elements must only directly contain properly-ordered <dt> and <dd> groups, <script>, <template> or <div> elements",
+     "id": "definition-list",
+     "impact": "serious",
+     "nodes": Array [
+       Object {
+         "summary": "Fix all of the following:
+   dl element has direct children that are not allowed: div > [role=status]",
+         "target": Array [
+           "section[data-analytics-tab=\"sales-data\"] > .analytics-output-hub__readings",
+         ],
+       },
+     ],
+   },
+ ]
```

```
Error: weather-validation automated WCAG violations at 390

expect(received).toEqual(expected) // deep equality

- Expected  -  1
+ Received  + 16

- Array []
+ Array [
+   Object {
+     "help": "<dl> elements must only directly contain properly-ordered <dt> and <dd> groups, <script>, <template> or <div> elements",
+     "id": "definition-list",
+     "impact": "serious",
+     "nodes": Array [
+       Object {
+         "summary": "Fix all of the following:
+   dl element has direct children that are not allowed: div > [role=status]",
+         "target": Array [
+           "section[data-analytics-tab=\"weather-validation\"] > .analytics-output-hub__readings",
+         ],
+       },
+     ],
+   },
+ ]
```

# Page snapshot

```yaml
- generic [ref=e1]:
  - button "Open Next.js Dev Tools" [ref=e7] [cursor=pointer]
  - alert [ref=e11]
  - generic [ref=e12]:
    - complementary [ref=e13]:
      - generic [ref=e15]:
        - img "MedShield logo" [ref=e17]
        - generic [ref=e18]:
          - generic [ref=e19]: MedShield
          - generic [ref=e20]: Pharma Corp.
      - navigation [ref=e21]:
        - generic [ref=e22]: Analytics
        - button "Overview" [ref=e23] [cursor=pointer]
        - button "Sales Diagnostics" [ref=e30] [cursor=pointer]
        - button "Product Prioritization" [ref=e34] [cursor=pointer]
        - button "Area Prioritization" [ref=e38] [cursor=pointer]
        - generic [ref=e43]: DSS
        - button "Forecast Modeling" [ref=e44] [cursor=pointer]
        - button "Prescriptive Planning" [ref=e47] [cursor=pointer]
        - button "Data Source" [ref=e51] [cursor=pointer]
        - button "View Sales Data" [ref=e56] [cursor=pointer]
        - button "Weather API Validation" [ref=e61] [cursor=pointer]
        - link "Itemized sales preview" [ref=e65] [cursor=pointer]:
          - /url: /itemized-preview
      - generic [ref=e70]:
        - group "Signed-in MedShield account" [ref=e72]:
          - generic [ref=e73]: MS
          - generic [ref=e74]:
            - generic [ref=e75]: Workspace access
            - generic [ref=e76]: Admin
            - generic [ref=e77]: admin@medshield.com
        - generic [ref=e80]:
          - button "Open help" [ref=e81] [cursor=pointer]
          - button "Log Out" [ref=e85] [cursor=pointer]
        - generic [ref=e89]: v2.5 Enterprise Decision Support
    - main [ref=e90]:
      - generic [ref=e92]:
        - button "Open navigation" [active] [ref=e93] [cursor=pointer]
        - generic [ref=e95]:
          - generic [ref=e96]: Weather API Validation
          - generic [ref=e97]: Validate PAGASA history and provider weather proxies stored in Databricks
      - generic [ref=e98]:
        - generic [ref=e99]: Exclude Contracts · 2017–2026 · Approval pending
        - group [ref=e100]:
          - generic "Source details" [ref=e101]
      - generic [ref=e102]:
        - text: ▸
        - generic [ref=e103]:
          - region [ref=e104]:
            - paragraph [ref=e105]: Historical observations and provider proxies
            - heading "What observations and provider agreement are available?" [level=2] [ref=e106]
            - paragraph [ref=e107]: Use this page’s provider, location, year and weather-variable controls. These observations are not an official warning feed.
            - generic [ref=e108]:
              - generic [ref=e109]:
                - term [ref=e110]: Observation status
                - status [ref=e111]: PAGASA | Databricks Gold | Monthly aggregate | 2024-01 to 2024-12 · Candidate
              - generic [ref=e112]:
                - term [ref=e113]: Coverage
                - status [ref=e114]: 48 weather records · 0 sales matches
            - group "Weather API Validation outputs" [ref=e115]:
              - button "Download displayed summary" [ref=e116] [cursor=pointer]
              - button "Inspect weather observations" [ref=e117] [cursor=pointer]
              - button "Read provider evidence" [ref=e118] [cursor=pointer]
            - paragraph [ref=e119]: The summary captures displayed text. Use each source-specific export for full values, identities and method details.
            - group [ref=e120]:
              - generic "How to interpret these outputs" [ref=e121] [cursor=pointer]
          - region [ref=e122]:
            - generic [ref=e123]:
              - generic [ref=e124]:
                - heading "Weather API Validation" [level=2] [ref=e125]
                - generic [ref=e126]: Compare PAGASA history with labeled NASA POWER / Open-Meteo proxies. Historical agreement does not establish forecast accuracy.
              - button "Refresh selected API" [disabled] [ref=e128]
            - generic [ref=e129]:
              - generic [ref=e130]:
                - generic [ref=e131]: Provider / model
                - combobox "Provider / model" [ref=e132]:
                  - option "PAGASA official history" [selected]
                  - option "NASA POWER proxy"
                  - option "Open-Meteo ERA5 proxy"
                  - option "Open-Meteo ERA5-Seamless proxy"
                  - option "Open-Meteo ECMWF IFS proxy"
              - generic [ref=e133]:
                - generic [ref=e134]: Territory point
                - combobox "Territory point" [ref=e135]:
                  - option "All Territories" [selected]
                  - option "Albay"
                  - option "Batangas"
                  - option "Camarines Norte"
                  - option "Camarines Sur"
                  - option "Catanduanes"
                  - option "Cavite"
                  - option "Laguna"
                  - option "Marinduque"
                  - option "Masbate"
                  - option "Metro Manila"
                  - option "Occidental Mindoro"
                  - option "Oriental Mindoro"
                  - option "Palawan"
                  - option "Quezon"
                  - option "Rizal"
                  - option "Romblon"
                  - option "Sorsogon"
              - generic [ref=e136]:
                - generic [ref=e137]: Year
                - combobox "Year" [ref=e138]:
                  - option "All Years"
                  - option "2026"
                  - option "2025"
                  - option "2024" [selected]
                  - option "2023"
                  - option "2022"
                  - option "2021"
                  - option "2020"
                  - option "2019"
                  - option "2018"
                  - option "2017"
              - generic [ref=e139]:
                - generic [ref=e140]: Observation grain
                - strong [ref=e141]: Monthly observations
              - generic [ref=e142]:
                - generic [ref=e143]: Columns
                - combobox "Columns" [ref=e144]:
                  - option "Compact" [selected]
                  - option "Full evidence"
            - generic [ref=e145]: PAGASA | Databricks Gold | Monthly aggregate | 2024-01 to 2024-12 · Candidate
            - region "Weather observations, scroll for all columns" [ref=e146]:
              - table [ref=e147]:
                - rowgroup [ref=e148]:
                  - row [ref=e149]:
                    - columnheader "Period" [ref=e150]
                    - columnheader "Area" [ref=e151]
                    - columnheader "Provider" [ref=e152]
                    - columnheader "Rainfall" [ref=e153]
                - rowgroup [ref=e154]:
                  - row [ref=e155]:
                    - cell "2024-01" [ref=e156]
                    - cell "Batangas" [ref=e157]
                    - cell "PAGASA" [ref=e158]
                    - cell "14.2 mm" [ref=e159]
                  - row [ref=e160]:
                    - cell "2024-01" [ref=e161]
                    - cell "Camarines Norte" [ref=e162]
                    - cell "PAGASA" [ref=e163]
                    - cell "546.0 mm" [ref=e164]
                  - row [ref=e165]:
                    - cell "2024-01" [ref=e166]
                    - cell "Cavite" [ref=e167]
                    - cell "PAGASA" [ref=e168]
                    - cell "1.0 mm" [ref=e169]
                  - row [ref=e170]:
                    - cell "2024-01" [ref=e171]
                    - cell "Quezon" [ref=e172]
                    - cell "PAGASA" [ref=e173]
                    - cell "104.1 mm" [ref=e174]
                  - row [ref=e175]:
                    - cell "2024-02" [ref=e176]
                    - cell "Batangas" [ref=e177]
                    - cell "PAGASA" [ref=e178]
                    - cell "11.8 mm" [ref=e179]
                  - row [ref=e180]:
                    - cell "2024-02" [ref=e181]
                    - cell "Camarines Norte" [ref=e182]
                    - cell "PAGASA" [ref=e183]
                    - cell "99.5 mm" [ref=e184]
                  - row [ref=e185]:
                    - cell "2024-02" [ref=e186]
                    - cell "Cavite" [ref=e187]
                    - cell "PAGASA" [ref=e188]
                    - cell "2.6 mm" [ref=e189]
                  - row [ref=e190]:
                    - cell "2024-02" [ref=e191]
                    - cell "Quezon" [ref=e192]
                    - cell "PAGASA" [ref=e193]
                    - cell "28.3 mm" [ref=e194]
                  - row [ref=e195]:
                    - cell "2024-03" [ref=e196]
                    - cell "Batangas" [ref=e197]
                    - cell "PAGASA" [ref=e198]
                    - cell "6.0 mm" [ref=e199]
                  - row [ref=e200]:
                    - cell "2024-03" [ref=e201]
                    - cell "Camarines Norte" [ref=e202]
                    - cell "PAGASA" [ref=e203]
                    - cell "97.5 mm" [ref=e204]
                  - row [ref=e205]:
                    - cell "2024-03" [ref=e206]
                    - cell "Cavite" [ref=e207]
                    - cell "PAGASA" [ref=e208]
                    - cell "8.7 mm" [ref=e209]
                  - row [ref=e210]:
                    - cell "2024-03" [ref=e211]
                    - cell "Quezon" [ref=e212]
                    - cell "PAGASA" [ref=e213]
                    - cell "151.2 mm" [ref=e214]
                  - row [ref=e215]:
                    - cell "2024-04" [ref=e216]
                    - cell "Batangas" [ref=e217]
                    - cell "PAGASA" [ref=e218]
                    - cell "0.0 mm" [ref=e219]
                  - row [ref=e220]:
                    - cell "2024-04" [ref=e221]
                    - cell "Camarines Norte" [ref=e222]
                    - cell "PAGASA" [ref=e223]
                    - cell "9.6 mm" [ref=e224]
                  - row [ref=e225]:
                    - cell "2024-04" [ref=e226]
                    - cell "Cavite" [ref=e227]
                    - cell "PAGASA" [ref=e228]
                    - cell "0.0 mm" [ref=e229]
                  - row [ref=e230]:
                    - cell "2024-04" [ref=e231]
                    - cell "Quezon" [ref=e232]
                    - cell "PAGASA" [ref=e233]
                    - cell "5.6 mm" [ref=e234]
                  - row [ref=e235]:
                    - cell "2024-05" [ref=e236]
                    - cell "Batangas" [ref=e237]
                    - cell "PAGASA" [ref=e238]
                    - cell "134.7 mm" [ref=e239]
                  - row [ref=e240]:
                    - cell "2024-05" [ref=e241]
                    - cell "Camarines Norte" [ref=e242]
                    - cell "PAGASA" [ref=e243]
                    - cell "161.3 mm" [ref=e244]
                  - row [ref=e245]:
                    - cell "2024-05" [ref=e246]
                    - cell "Cavite" [ref=e247]
                    - cell "PAGASA" [ref=e248]
                    - cell "113.4 mm" [ref=e249]
                  - row [ref=e250]:
                    - cell "2024-05" [ref=e251]
                    - cell "Quezon" [ref=e252]
                    - cell "PAGASA" [ref=e253]
                    - cell "498.4 mm" [ref=e254]
                  - row [ref=e255]:
                    - cell "2024-06" [ref=e256]
                    - cell "Batangas" [ref=e257]
                    - cell "PAGASA" [ref=e258]
                    - cell "258.3 mm" [ref=e259]
                  - row [ref=e260]:
                    - cell "2024-06" [ref=e261]
                    - cell "Camarines Norte" [ref=e262]
                    - cell "PAGASA" [ref=e263]
                    - cell "195.4 mm" [ref=e264]
                  - row [ref=e265]:
                    - cell "2024-06" [ref=e266]
                    - cell "Cavite" [ref=e267]
                    - cell "PAGASA" [ref=e268]
                    - cell "248.4 mm" [ref=e269]
                  - row [ref=e270]:
                    - cell "2024-06" [ref=e271]
                    - cell "Quezon" [ref=e272]
                    - cell "PAGASA" [ref=e273]
                    - cell "214.2 mm" [ref=e274]
                  - row [ref=e275]:
                    - cell "2024-07" [ref=e276]
                    - cell "Batangas" [ref=e277]
                    - cell "PAGASA" [ref=e278]
                    - cell "488.8 mm" [ref=e279]
                  - row [ref=e280]:
                    - cell "2024-07" [ref=e281]
                    - cell "Camarines Norte" [ref=e282]
                    - cell "PAGASA" [ref=e283]
                    - cell "286.7 mm" [ref=e284]
                  - row [ref=e285]:
                    - cell "2024-07" [ref=e286]
                    - cell "Cavite" [ref=e287]
                    - cell "PAGASA" [ref=e288]
                    - cell "515.8 mm" [ref=e289]
                  - row [ref=e290]:
                    - cell "2024-07" [ref=e291]
                    - cell "Quezon" [ref=e292]
                    - cell "PAGASA" [ref=e293]
                    - cell "450.0 mm" [ref=e294]
                  - row [ref=e295]:
                    - cell "2024-08" [ref=e296]
                    - cell "Batangas" [ref=e297]
                    - cell "PAGASA" [ref=e298]
                    - cell "183.8 mm" [ref=e299]
                  - row [ref=e300]:
                    - cell "2024-08" [ref=e301]
                    - cell "Camarines Norte" [ref=e302]
                    - cell "PAGASA" [ref=e303]
                    - cell "142.8 mm" [ref=e304]
                  - row [ref=e305]:
                    - cell "2024-08" [ref=e306]
                    - cell "Cavite" [ref=e307]
                    - cell "PAGASA" [ref=e308]
                    - cell "260.9 mm" [ref=e309]
                  - row [ref=e310]:
                    - cell "2024-08" [ref=e311]
                    - cell "Quezon" [ref=e312]
                    - cell "PAGASA" [ref=e313]
                    - cell "189.8 mm" [ref=e314]
                  - row [ref=e315]:
                    - cell "2024-09" [ref=e316]
                    - cell "Batangas" [ref=e317]
                    - cell "PAGASA" [ref=e318]
                    - cell "178.2 mm" [ref=e319]
                  - row [ref=e320]:
                    - cell "2024-09" [ref=e321]
                    - cell "Camarines Norte" [ref=e322]
                    - cell "PAGASA" [ref=e323]
                    - cell "506.0 mm" [ref=e324]
                  - row [ref=e325]:
                    - cell "2024-09" [ref=e326]
                    - cell "Cavite" [ref=e327]
                    - cell "PAGASA" [ref=e328]
                    - cell "359.0 mm" [ref=e329]
                  - row [ref=e330]:
                    - cell "2024-09" [ref=e331]
                    - cell "Quezon" [ref=e332]
                    - cell "PAGASA" [ref=e333]
                    - cell "484.0 mm" [ref=e334]
                  - row [ref=e335]:
                    - cell "2024-10" [ref=e336]
                    - cell "Batangas" [ref=e337]
                    - cell "PAGASA" [ref=e338]
                    - cell "670.0 mm" [ref=e339]
                  - row [ref=e340]:
                    - cell "2024-10" [ref=e341]
                    - cell "Camarines Norte" [ref=e342]
                    - cell "PAGASA" [ref=e343]
                    - cell "913.1 mm" [ref=e344]
                  - row [ref=e345]:
                    - cell "2024-10" [ref=e346]
                    - cell "Cavite" [ref=e347]
                    - cell "PAGASA" [ref=e348]
                    - cell "302.7 mm" [ref=e349]
                  - row [ref=e350]:
                    - cell "2024-10" [ref=e351]
                    - cell "Quezon" [ref=e352]
                    - cell "PAGASA" [ref=e353]
                    - cell "483.7 mm" [ref=e354]
                  - row [ref=e355]:
                    - cell "2024-11" [ref=e356]
                    - cell "Batangas" [ref=e357]
                    - cell "PAGASA" [ref=e358]
                    - cell "39.4 mm" [ref=e359]
                  - row [ref=e360]:
                    - cell "2024-11" [ref=e361]
                    - cell "Camarines Norte" [ref=e362]
                    - cell "PAGASA" [ref=e363]
                    - cell "670.5 mm" [ref=e364]
                  - row [ref=e365]:
                    - cell "2024-11" [ref=e366]
                    - cell "Cavite" [ref=e367]
                    - cell "PAGASA" [ref=e368]
                    - cell "81.9 mm" [ref=e369]
                  - row [ref=e370]:
                    - cell "2024-11" [ref=e371]
                    - cell "Quezon" [ref=e372]
                    - cell "PAGASA" [ref=e373]
                    - cell "330.5 mm" [ref=e374]
                  - row [ref=e375]:
                    - cell "2024-12" [ref=e376]
                    - cell "Batangas" [ref=e377]
                    - cell "PAGASA" [ref=e378]
                    - cell "205.3 mm" [ref=e379]
                  - row [ref=e380]:
                    - cell "2024-12" [ref=e381]
                    - cell "Camarines Norte" [ref=e382]
                    - cell "PAGASA" [ref=e383]
                    - cell "1185.5 mm" [ref=e384]
                  - row [ref=e385]:
                    - cell "2024-12" [ref=e386]
                    - cell "Cavite" [ref=e387]
                    - cell "PAGASA" [ref=e388]
                    - cell "126.0 mm" [ref=e389]
                  - row [ref=e390]:
                    - cell "2024-12" [ref=e391]
                    - cell "Quezon" [ref=e392]
                    - cell "PAGASA" [ref=e393]
                    - cell "1146.2 mm" [ref=e394]
            - generic [ref=e395]: 48 weather records · 0 sales matches
            - group [ref=e397]:
              - generic "Coverage and interpretation" [ref=e398] [cursor=pointer]
```

# Test source

```ts
  1   | import { test, expect } from '@playwright/test'
  2   | import { writeFile } from 'node:fs/promises'
  3   | import path from 'node:path'
  4   | import { signInToReadyDashboard, waitForReadyDashboard } from './helpers/dashboard'
  5   | 
  6   | // Real local frontend/gateway/Gold. axe checks supplement visual and human AT review.
  7   | test('Step 3 current nine-page responsive accessibility audit', async ({ page }, info) => {
  8   |   test.setTimeout(360000)
  9   |   const errors: string[] = []
  10  |   page.on('pageerror', error => errors.push(error.message))
  11  |   await signInToReadyDashboard(page)
  12  |   await page.emulateMedia({ reducedMotion: 'reduce' })
  13  |   const records: unknown[] = []
  14  |   const ids = ['overview', 'revenue', 'products', 'territory', 'forecast', 'inventory', 'data', 'salesdata', 'weather']
  15  |   const actualIds = await page.locator('[data-dashboard-page]').evaluateAll(nodes => nodes.map(n => n.getAttribute('data-dashboard-page')))
  16  |   // Discover appended ledger/weather IDs from actual markup; never silently omit a page.
  17  |   expect(actualIds.length).toBe(9)
  18  |   expect(actualIds.slice(0, 7)).toEqual(ids.slice(0, 7))
  19  |   for (const width of [1440, 824, 390]) {
  20  |     await page.setViewportSize({ width, height: width === 1440 ? 900 : 1024 })
  21  |     for (const id of actualIds) {
  22  |       const nav = page.locator(`[data-dashboard-page="${id}"]`)
  23  |       if (width <= 1024 && await page.locator('.nav-toggle').getAttribute('aria-expanded') !== 'true') {
  24  |         await page.locator('.nav-toggle').click()
  25  |       }
  26  |       await nav.focus()
  27  |       await nav.press('Enter')
  28  |       await expect(page.locator('.page.active')).toHaveAttribute('id', `page-${id}`)
  29  |       await expect(nav).toHaveAttribute('aria-current', 'page')
  30  |       if (width <= 1024) await expect(page.locator('.sidebar')).toHaveAttribute('inert', '')
  31  |       await page.addScriptTag({ path: path.resolve('node_modules/axe-core/axe.min.js') })
  32  |       const audit = await page.evaluate(async () => {
  33  |         const result = await (window as any).axe.run('.medshield-root', {
  34  |           runOnly: { type: 'tag', values: ['wcag2a', 'wcag2aa', 'wcag21aa'] },
  35  |         })
  36  |         return {
  37  |           violations: result.violations.map((v: any) => ({ id: v.id, impact: v.impact,
  38  |             help: v.help, nodes: v.nodes.map((n: any) => ({ target: n.target, summary: n.failureSummary })) })),
  39  |           incomplete: result.incomplete.map((v: any) => ({ id: v.id, nodes: v.nodes.length })),
  40  |           passes: result.passes.length,
  41  |         }
  42  |       })
  43  |       const geometry = await page.evaluate(() => ({ width: innerWidth, documentWidth: document.documentElement.scrollWidth }))
  44  |       records.push({ id, width, geometry, ...audit })
  45  |       await writeFile(info.outputPath('audit.json'), JSON.stringify({ records, errors }, null, 2))
  46  |       await page.screenshot({ path: info.outputPath(`${id}-${width}.png`), fullPage: true, animations: 'disabled' })
  47  |       expect.soft(geometry.documentWidth, `${id} document overflow at ${width}`).toBeLessThanOrEqual(width + 1)
> 48  |       expect.soft(audit.violations, `${id} automated WCAG violations at ${width}`).toEqual([])
      |                                                                                    ^ Error: weather-validation automated WCAG violations at 390
  49  |     }
  50  |   }
  51  |   expect(errors).toEqual([])
  52  | })
  53  | 
  54  | for (const failure of ['503', 'network'] as const) {
  55  |   test(`Step 3 source ${failure} clears stale UI and recovers`, async ({ page }, info) => {
  56  |     test.setTimeout(150000)
  57  |     await signInToReadyDashboard(page)
  58  |     await expect(page.locator('canvas').first()).toBeAttached()
  59  |     let intercepted = 0
  60  |     await page.route('**/api/financial/dashboard*', route => {
  61  |       intercepted++
  62  |       return failure === '503'
  63  |         ? route.fulfill({ status: 503, contentType: 'application/json', body: '{"error":"Browser-only QA simulation"}' })
  64  |         : route.abort('failed')
  65  |     })
  66  |     await page.reload()
  67  |     await expect(page.locator('.medshield-root')).toHaveAttribute('data-source-state', 'unavailable', { timeout: 90000 })
  68  |     const alert = page.locator('.medshield-root [role="alert"]')
  69  |     await expect(alert).toContainText('Databricks data is unavailable')
  70  |     await expect(page.locator('canvas, #planExport, #researchExport')).toHaveCount(0)
  71  |     expect(intercepted).toBeGreaterThan(0)
  72  |     await alert.screenshot({ path: info.outputPath('unavailable.png') })
  73  |     await page.unroute('**/api/financial/dashboard*')
  74  |     await page.reload()
  75  |     await waitForReadyDashboard(page)
  76  |     await expect(page.locator('canvas').first()).toBeAttached()
  77  |     // Empty validation live regions remain mounted in the ready dashboard.
  78  |     await expect(page.locator('.medshield-root [role="alert"]').filter({ hasText: 'Databricks data is unavailable' })).toHaveCount(0)
  79  |     await writeFile(info.outputPath('recovery.json'), JSON.stringify({ failure, intercepted,
  80  |       stale_analytics_removed: true, ready_after_override_removed: true,
  81  |       real_warehouse_outage: false, hosted_or_disaster_recovery_verified: false }, null, 2))
  82  |   })
  83  | }
  84  | 
  85  | test('Step 3 blank Planning expanded fields retain names and keyboard access', async ({ page }, info) => {
  86  |   test.setTimeout(180000)
  87  |   page.setDefaultTimeout(15000)
  88  |   await signInToReadyDashboard(page)
  89  |   await page.locator('[data-dashboard-page="inventory"]').click()
  90  |   await page.selectOption('#planTerritory', 'all')
  91  |   await expect.poll(() => page.locator('#planInputs input').count(), { timeout: 90000 }).toBeGreaterThan(0)
  92  |   const records: unknown[] = []
  93  |   for (const width of [1440, 824, 390]) {
  94  |     await page.setViewportSize({ width, height: 900 })
  95  |     const active = page.locator('#page-inventory')
  96  |     let opened = 0
  97  |     while (await active.locator('details:not([open]) > summary:visible').count()) {
  98  |       expect(opened).toBeLessThan(100)
  99  |       await active.locator('details:not([open]) > summary:visible').first().press('Enter')
  100 |       opened++
  101 |     }
  102 |     const inputs = page.locator('#planInputs input')
  103 |     expect(await inputs.evaluateAll(nodes => nodes.every(n => (n as HTMLInputElement).value === ''))).toBe(true)
  104 |     await expect(page.locator('#planAcknowledged')).not.toBeChecked()
  105 |     await expect(page.locator('#planExport')).toBeDisabled()
  106 |     await page.addScriptTag({ path: path.resolve('node_modules/axe-core/axe.min.js') })
  107 |     const violations = await active.evaluate(async element => {
  108 |       const result = await (window as any).axe.run(element, { runOnly: { type: 'tag', values: ['wcag2a', 'wcag2aa', 'wcag21aa'] } })
  109 |       return result.violations.map((v: any) => ({ id: v.id, nodes: v.nodes.map((n: any) => ({ target: n.target, html: n.html })) }))
  110 |     })
  111 |     await inputs.first().focus()
  112 |     for (let step = 0; step < 20; step++) {
  113 |       expect(await page.evaluate(() => !!document.activeElement?.closest('#page-inventory') && !document.activeElement?.closest('[inert]'))).toBe(true)
  114 |       await page.keyboard.press('Tab')
  115 |     }
  116 |     records.push({ width, opened, blank_inputs: await inputs.count(), focus_steps: 20, violations })
  117 |     await writeFile(info.outputPath('planning.json'), JSON.stringify(records, null, 2))
  118 |     await page.screenshot({ path: info.outputPath(`planning-expanded-${width}.png`), animations: 'disabled' })
  119 |     expect.soft(violations, `Planning expanded at ${width}`).toEqual([])
  120 |   }
  121 | })
  122 | 
  123 | test('Step 3 expanded research regions and help keyboard behavior', async ({ page }, info) => {
  124 |   test.setTimeout(240000)
  125 |   page.setDefaultTimeout(15000)
  126 |   await signInToReadyDashboard(page)
  127 |   await page.emulateMedia({ reducedMotion: 'reduce' })
  128 |   const records: unknown[] = []
  129 |   for (const width of [1440, 824, 390]) {
  130 |     await page.setViewportSize({ width, height: 900 })
  131 |     await expect(page.locator('body')).toHaveAttribute('data-nav-state', width <= 1024 ? 'hidden' : 'expanded')
  132 |     for (const id of ['products', 'forecast']) {
  133 |       if (width <= 1024 && await page.locator('.nav-toggle').getAttribute('aria-expanded') !== 'true') await page.locator('.nav-toggle').click()
  134 |       await page.locator(`[data-dashboard-page="${id}"]`).click()
  135 |       const active = page.locator(`#page-${id}`)
  136 |       let expanded = 0
  137 |       // Responsive rendering can replace evidence rows; rediscover each summary.
  138 |       while (await active.locator('details:not([open]) > summary:visible').count()) {
  139 |         expect(expanded, 'bounded expansion must finish').toBeLessThan(100)
  140 |         await active.locator('details:not([open]) > summary:visible').first().press('Enter')
  141 |         expanded++
  142 |       }
  143 |       await page.addScriptTag({ path: path.resolve('node_modules/axe-core/axe.min.js') })
  144 |       const violations = await active.evaluate(async element => {
  145 |         const result = await (window as any).axe.run(element, {
  146 |           runOnly: { type: 'tag', values: ['wcag2a', 'wcag2aa', 'wcag21aa'] },
  147 |         })
  148 |         return result.violations.map((v: any) => ({ id: v.id, nodes: v.nodes.map((n: any) => ({ target: n.target, html: n.html, summary: n.failureSummary })) }))
```