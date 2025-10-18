import React from "react";
import "./Button.css";




export default function Button(props: { user_name?: string }) {
     return (
        <button>
            <div>This will be the Headline: {props.user_name}</div>
            <br></br>
            <div>This will be the description</div>
            <br></br>
        </button>

    );
}