import React from "react";
import TextField from '@mui/material/TextField';

export default class MyCustomField extends React.Component {

    constructor(props) {
      super(props);

      this.state = {
        value: props.initialValue,
      };
    }

    handleChange = (event) => {
      this.setState({
        value: event.target.value,
      });
    };

    render() {
      return (
        <div>
          <TextField
            value={this.state.value}
            onChange={this.handleChange}
            hiddenLabel
            fullWidth 
            type="text"
            className="modal-input"
            size="medium"
            multiline
            inputProps={{style: {fontSize: 18, padding: 2, lineHeight: 1.25}}}
            style={{ marginBottom: '10px' }}
          />
        </div>
      );
    }
  }