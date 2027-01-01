
export const projects = [
  {
    slug: "customer-churn-prediction",
    title: "Customer Churn Prediction",
    category: "Classification",
    description:
      "Explore how customer information can be used to estimate whether a customer may leave a telecommunications service.",
    dataset: "Telco Customer Churn — documentation pending",
    algorithms: ["Logistic Regression", "Random Forest"],
    problem:
      "Customer churn makes it difficult for subscription-based businesses to maintain long-term relationships. This experiment explores a supervised learning approach to identify customers who may be at risk of leaving.",
    objective: [
      "Understand the features associated with customer churn.",
      "Prepare customer data for a classification task.",
      "Train and compare classification algorithms.",
      "Evaluate model performance using suitable classification metrics."
    ],
    workflow: [
      "Problem understanding",
      "Data inspection and cleaning",
      "Exploratory data analysis",
      "Feature preparation",
      "Model training",
      "Evaluation and interpretation"
    ],
    evaluation: ["Accuracy", "Precision", "Recall", "F1-score", "Confusion matrix"],
    status: "Project template",
    notebook: null,
    results: null,
    sourceUrl: ""
  },

  {
    slug: "house-price-prediction",
    title: "House Price Prediction",
    category: "Regression",
    description:
      "Explore regression techniques for estimating California median house values from housing, income and geographic features.",
    dataset: "California housing dataset — 20,640 rows, 10 columns",
    algorithms: [
      "Linear Regression",
      "Ridge Regression",
      "Lasso Regression",
      "Decision Tree Regressor",
      "Random Forest Regressor"
    ],
    problem:
      "Median house values are influenced by several housing, demographic and location-related factors. This experiment investigates how regression models learn these relationships and how their predictions compare.",
    objective: [
      "Inspect the dataset and identify missing values and feature types.",
      "Explore distributions and relationships between housing features.",
      "Create additional features and prepare data for regression.",
      "Train linear, regularised and tree-based regression models.",
      "Compare model performance using test-set R².",
      "Review model assumptions and training versus test performance."
    ],
    workflow: [
      "Problem understanding",
      "Data loading and assessment",
      "Data cleaning",
      "Exploratory data analysis",
      "Feature engineering",
      "Preprocessing and scaling",
      "Model training",
      "Model evaluation and improvement"
    ],
    evaluation: [
      "R² score",
      "Mean Squared Error",
      "Root Mean Squared Error",
      "Cross-validation"
    ],
    status: "Notebook available",

    results: {
      primaryMetric: "Test R²",
      bestModel: "Random Forest Regressor",
      bestScore: 0.8155044362659125,
      trainScore: 0.9736806530572224,

      models: [
        {
          name: "Linear Regression (improved)",
          testR2: 0.6536860002293172
        },
        {
          name: "Ridge Regression",
          testR2: 0.6534896201115925
        },
        {
          name: "Lasso Regression",
          testR2: 0.6536765706553856
        },
        {
          name: "Decision Tree Regressor",
          testR2: 0.6582532219448916
        },
        {
          name: "Random Forest Regressor",
          testR2: 0.8155044362659125
        }
      ],

      datasetRows: 20640,
      datasetColumns: 10,
      missingTotalBedrooms: 207,

      trainTestNote:
        "The Random Forest training score is higher than its test score. This gap is a reason to investigate generalisation; it does not by itself establish the cause."
    },

    notebook: {
      title: "House Price Prediction — Experiment Notebook",
      description:
        "The notebook documents data assessment, cleaning, exploratory analysis, feature engineering, preprocessing, regression experiments and model evaluation.",
      htmlUrl: "/notebooks/linear_regression.html",
      downloadUrl: "",
      ipynbUrl: "",
      githubUrl: ""
    },

    sourceUrl: ""
  },

  {
    slug: "customer-segmentation",
    title: "Customer Segmentation",
    category: "Clustering",
    description:
      "Investigate customer similarities and discover groups without using predefined labels.",
    dataset: "Customer dataset — documentation pending",
    algorithms: ["K-Means Clustering"],
    problem:
      "Customers may have different behaviours and characteristics. Clustering can help explore these patterns by grouping similar observations together.",
    objective: [
      "Explore customer characteristics.",
      "Prepare features for an unsupervised learning task.",
      "Experiment with clustering and cluster selection.",
      "Interpret the resulting groups."
    ],
    workflow: [
      "Problem understanding",
      "Data inspection",
      "Feature scaling",
      "Cluster exploration",
      "Model fitting",
      "Cluster interpretation"
    ],
    evaluation: [
      "Silhouette score",
      "Inertia / elbow method",
      "Cluster visualisation"
    ],
    status: "Project template",
    notebook: null,
    results: null,
    sourceUrl: ""
  }
];
