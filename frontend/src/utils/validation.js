export function validateProject(values) {
  const errors = {};
  const required = (v) => v !== "" && v !== null && v !== undefined;

  // Required fields
  ["code", "name", "phase", "start", "completion"].forEach((field) => {
    if (!required(values[field])) {
      errors[field] = "This field is required.";
    }
  });

  // Numbers
  ["budget_m", "forecast_m", "committed_m"].forEach((field) => {
    if (!required(values[field])) {
      errors[field] = "Required.";
    } else if (isNaN(values[field])) {
      errors[field] = "Must be a number.";
    } else if (Number(values[field]) < 0) {
      errors[field] = "Cannot be negative.";
    }
  });

  // Dates
  if (required(values.start) && required(values.completion)) {
    if (new Date(values.start) > new Date(values.completion)) {
      errors.completion = "Completion must be after start.";
    }
  }

  return errors;
}
