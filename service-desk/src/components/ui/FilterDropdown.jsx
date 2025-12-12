import React from 'react';
import CustomDropdown from './CustomDropdown';

const FilterDropdown = ({ options, placeholder, value, onChange, isDarkMode = false }) => {
  return (
    <CustomDropdown
      label={placeholder}
      value={value}
      options={options}
      onChange={onChange}
      isDarkMode={isDarkMode}
    />
  );
};

export default FilterDropdown;

