
import { Field, getIn } from "formik";
import Select from "react-select";

const FormikField = ({
  name,
  type = "text",
  options = [],
  onChange,
  onInputChange,
  multiple = false,
  align = "",
  ...rest
}) => {
  return (
    <Field name={name}>
      {({
        form: { values, setFieldValue, setFieldTouched, errors, touched },
      }) => {
        const fieldValue = getIn(values, name);
        const errorValue = getIn(errors, name);
        const touchedValue = getIn(touched, name);

        const handleChange = (selectedOption) => {
          if (type === "select") {
            // Handle react-select change
            if (multiple) {
              // For multi-select, selectedOption is an array
              const selectedValues = selectedOption
                ? selectedOption.map((opt) => opt.value)
                : [];
              setFieldValue(name, selectedValues);
            } else {
              // For single select, selectedOption is an object or null
              const selectedValue = selectedOption ? selectedOption.value : "";
              setFieldValue(name, selectedValue);
            }
            if (onChange) {
              // Call custom onChange with a synthetic event for consistency
              onChange({
                target: {
                  name,
                  value: multiple
                    ? selectedOption?.map((opt) => opt.value) || []
                    : selectedOption?.value || "",
                },
              });
            }
          } else if (type === "file") {
            const file = selectedOption.target.files[0] || null;
            setFieldValue(name, file);
            if (onChange) {
              onChange(selectedOption);
            }
          } else if (type === "checkbox-group") {
            const { value, checked } = selectedOption.target;
            const currentValues = Array.isArray(values[name])
              ? values[name]
              : [];
            let newValues;
            if (checked) {
              newValues = [...currentValues, value];
            } else {
              newValues = currentValues.filter((val) => val !== value);
            }
            setFieldValue(name, newValues);
            if (onChange) {
              onChange(selectedOption);
            }
          } else {
            const { value } = selectedOption.target;
            setFieldValue(name, value);
            if (onChange) {
              onChange(selectedOption);
            }
          }
        };

        // Handle search typing in react-select
        const handleInputChange = (inputValue, actionMeta) => {
          if (onInputChange) {
            onInputChange(inputValue);
          }
        };

        // Map options to react-select format
        const selectOptions = options.map((option) => ({
          label: option.label,
          value: option.value,
        }));

        // Get selected value for react-select
        const selectedValue =
          type === "select"
            ? multiple
              ? selectOptions.filter(
                  (o) =>
                    Array.isArray(fieldValue) && fieldValue.includes(o.value),
                )
              : selectOptions.find((o) => o.value === fieldValue) || null
            : null;

        return (
          <>
            {type === "select" ? (
              <Select
                name={name}
                options={selectOptions}
                isMulti={multiple}
                value={selectedValue}
                onInputChange={handleInputChange}
                onChange={handleChange}
                onBlur={() => setFieldTouched(name, true)}
                placeholder={rest.placeholder || "Select an option"}
                isClearable
                isSearchable
                menuPlacement="auto"
                menuPortalTarget={document.body}
                classNamePrefix="react-select"
                isDisabled={rest.disabled}
                {...rest}
              />
            ) : type === "textarea" ? (
              <textarea
                name={name}
                value={values[name] || ""}
                onChange={handleChange}
                {...rest}
              />
            ) : type === "checkbox-group" ? (
              <div
                className={`checkbox-group ${
                  align === "horizontal" ? "d-flex flex-wrap gap-3" : ""
                }`}
                role="group"
                aria-labelledby={`${name}-label`}
              >
                {options.map((option) => {
                  const currentValues = Array.isArray(values[name])
                    ? values[name]
                    : [];
                  const isChecked = currentValues.includes(
                    option.value.toString(),
                  );
                  return (
                    <div key={option.value} className="form-check mb-2">
                      <input
                        className="form-check-input"
                        type="checkbox"
                        id={`${name}_${option.value}`}
                        name={name}
                        value={option.value.toString()}
                        checked={isChecked}
                        onChange={handleChange}
                      />
                      <label
                        className="form-check-label"
                        htmlFor={`${name}_${option.value}`}
                      >
                        {option.label}
                      </label>
                    </div>
                  );
                })}
              </div>
            ) : type === "file" ? (
              <input
                name={name}
                type="file"
                onChange={handleChange}
                {...rest}
              />
            ) : type === "number" ? (
              <input
                name={name}
                type={type}
                value={values[name]}
                onChange={handleChange}
                {...rest}
              />
            ) : (
              <input
                name={name}
                type={type}
                value={values[name] || ""}
                onChange={handleChange}
                {...rest}
              />
            )}
            {touchedValue && errorValue && (
              <p className="error">{errorValue}</p>
            )}
          </>
        );
      }}
    </Field>
  );
};

export default FormikField;
