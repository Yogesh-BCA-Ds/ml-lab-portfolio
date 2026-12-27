export const projects = [
  {
    slug: "customer-churn-prediction", title: "Customer Churn Prediction", category: "Classification",
    description: "Explore how customer information can be used to estimate whether a customer may leave a telecommunications service.",
    dataset: "Telco Customer Churn", algorithms: ["Logistic Regression", "Random Forest"],
    problem: "Customer churn makes it difficult for subscription-based businesses to maintain long-term relationships. This experiment explores a supervised learning approach to identify customers who may be at risk of leaving.",
    objective: ["Understand the features associated with customer churn.", "Prepare customer data for a classification task.", "Train and compare classification algorithms.", "Evaluate model performance using suitable classification metrics."],
    workflow: ["Problem understanding", "Data inspection and cleaning", "Exploratory data analysis", "Feature preparation", "Model training", "Evaluation and interpretation"],
    evaluation: ["Accuracy", "Precision", "Recall", "F1-score", "Confusion matrix"], status: "Project template", notebookUrl: "", sourceUrl: ""
  },
  {
    slug: "house-price-prediction", title: "House Price Prediction", category: "Regression",
    description: "Explore regression techniques for estimating property prices from housing-related features.",
    dataset: "Housing dataset — to be documented", algorithms: ["Linear Regression", "Random Forest Regressor"],
    problem: "Property prices can depend on several factors. This experiment provides a space to study relationships between housing features and a continuous target value.",
    objective: ["Inspect and understand housing features.", "Prepare numerical and categorical variables.", "Train regression models.", "Compare predictions with actual values and interpret errors."],
    workflow: ["Problem understanding", "Data inspection", "Exploratory analysis", "Feature preparation", "Model training", "Residual and error analysis"],
    evaluation: ["MAE", "MSE", "RMSE", "R² score"], status: "Project template", notebookUrl: "", sourceUrl: "",
    notebook: {
  title: "house price prediction",
  htmlUrl: "/notebooks/linear_regression.html",

  githubUrl: "",

  downloadUrl: ""
},
  },
  {
    slug: "customer-segmentation", title: "Customer Segmentation", category: "Clustering",
    description: "Investigate customer similarities and discover groups without using predefined labels.",
    dataset: "Customer dataset — to be documented", algorithms: ["K-Means Clustering"],
    problem: "Customers may have different behaviours and characteristics. Clustering can help explore these patterns by grouping similar observations together.",
    objective: ["Explore customer characteristics.", "Prepare features for an unsupervised learning task.", "Experiment with clustering and cluster selection.", "Interpret the resulting groups."],
    workflow: ["Problem understanding", "Data inspection", "Feature scaling", "Cluster exploration", "Model fitting", "Cluster interpretation"],
    evaluation: ["Silhouette score", "Inertia / elbow method", "Cluster visualisation"], status: "Project template", notebookUrl: "", sourceUrl: ""
  }
];
