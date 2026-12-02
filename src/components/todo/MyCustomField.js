import React, { forwardRef } from "react";
import TextField from '@mui/material/TextField';
import './MyCustomField.css'; // Import CSS file for custom styling

const MyCustomField = forwardRef((props, ref) => {
    const [value, setValue] = React.useState(props.initialValue);

    const handleChange = (event) => {
      setValue(event.target.value);
    };

    const getValue = () => {
      return value;
    };

    React.useImperativeHandle(ref, () => ({
      getValue: getValue
    }));

    return (
      <div className="custom-textfield-container">
        <TextField
          value={value}
          onChange={handleChange}
          hiddenLabel
          fullWidth 
          type="text"
          className="modal-input"
          size="medium"
          multiline
          inputProps={{ style: { fontSize: 18, padding: 2, lineHeight: 1.25, overflowY: 'auto' } }}
          style={{ marginBottom: '10px', overflowY: 'hidden' }}
        />
      </div>
    );
});

export default MyCustomField;
