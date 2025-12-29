function getEmptyRowHTML() {
    return `
            <td class="qtype-cell">
                <div class="row-number"></div>
                <select class="qType">
                    <option value="" disabled selected>Please select</option>
                    <option value="Information">Information</option>
                    <option value="Single Select">Single Select</option>
                    <option value="Multi Select">Multi Select</option>
                    <option value="Open Text">Open Text</option>
                    <option value="Open Numeric">Open Numeric</option>
                    <option value="Drop Down">Drop Down</option>
                    <option value="Single Select Grid">Single Select Grid</option>
                    <option value="Single Grid with Other">Single Grid with Other</option>
                    <option value="Single Grid with Oth + NA">Single Grid with Oth + NA</option>
                    <option value="Multi Select Grid">Multi Select Grid</option>
                    <option value="Numeric Grid">Numeric Grid</option>
                    <option value="3D Numeric Grid">3D Numeric Grid</option>
                </select>
            </td>
            <td><input type="text" class="qID"></td>
            <td><input type="text" class="innerQID"></td>
            <td><textarea class="qText" placeholder="Add question text here..."></textarea></td>
            <td><textarea class="sideResp" placeholder="Enter each response on a new line"></textarea>
            <textarea class="otherResp"
                            placeholder="Other response label"
                            style="display:none;"></textarea>
            <textarea class="naResp"
                              placeholder="NA response label"
                              style="display:none;"></textarea>

            <select class="sideOrder" style="height:20px;padding:0 4px;font-size:12px;line-height:1;width: 100%;">
                        <option value="">Rows Order Type</option>
                        <option value="Ran">Ran</option>
                        <option value="Rot">Rot</option>
                        <option value="Asc">Asc</option>
                        <option value="Dsc">Dsc</option>
                    </select>
            </td>
            <td><textarea class="topResp" placeholder="Enter each response on a new line"></textarea>
            <select class="topOrder" style="height:20px;padding:0 4px;font-size:12px;line-height:1;width: 100%;">
                        <option value="">Column Order Type</option>
                        <option value="Ran">Ran</option>
                        <option value="Rot">Rot</option>
                        <option value="Asc">Asc</option>
                        <option value="Dsc">Dsc</option>
                    </select>
            </td>
            <td><input type="text" class="exclusiveOpt"></td>
            <td>
                <input type="number"
                    class="rangeMin"
                    placeholder="Min"
                    style="width:45%; display:inline-block;">

                <input type="number"
                    class="rangeMax"
                    placeholder="Max"
                    style="width:45%; display:inline-block; margin-left:5%;">
            </td>
           <td>
                <div class="termination-wrapper">
                    <label style="display:flex;align-items:center;gap:6px;">
                        <input type="checkbox" class="terminationChk">
                        Terminate
                    </label>
                    <select class="terminationType" style="display:none">
                        <option value="">Select condition</option>
                        <option value="containsAny">Contains Any</option>
                        <option value="equals">Equals</option>
                        <option value="gt">Greater Than</option>
                        <option value="lt">Less Than</option>
                        <option value="range">Between</option>
                        <option value="answercounteq">Answercount Equal</option>
                        <option value="answercountgt">Answercount Greater Then</option>
                        <option value="answercountlt">Answercount Less Then</option>
                        <option value="custom">Custom</option>
                    </select>
                    <textarea class="terminationLogic"
                        placeholder="e.g. ContainsAny(Q1,{1,2})"
                        style="display:none; width:100%; margin-top:6px; height:50px;"></textarea>
                </div>
            </td>
	     <td>
    		<select class="fnList">
        	    <option value="" disabled selected>Please select</option>
                <option value="constant_sum">Constant Sum</option>
                <option value="ranking">Ranking</option>
                <option value="word_count">Word Count</option>
                <option value="single_grid_other">Single select Other</option>
                <option value="custom_example">Custom Example</option>
                <option value="">No function</option>
   		</select>
        <input type="number"
                class="fnParam fnWordCount"
                placeholder="Words"
                style="display:none; margin-top:4px;">
  	    </td>	
            <td><button class="btn-remove" onclick="removeRow(this)">Remove</button></td>
        `;
}


document.getElementById("editSyntaxBtn").addEventListener("click", function () {

    const meta = document.getElementById("metadataOutput");
    const route = document.getElementById("routingOutput");
    const btn = this;

    const isEditing = meta.getAttribute("contenteditable") === "true";

    if (isEditing) {
        // Disable editing
        meta.setAttribute("contenteditable", "false");
        route.setAttribute("contenteditable", "false");
        btn.textContent = "Enable Edit";
    } else {
        // Enable editing
        meta.setAttribute("contenteditable", "true");
        route.setAttribute("contenteditable", "true");
        meta.focus();
        btn.textContent = "Disable Edit";
    }
});



document.addEventListener("keydown", function (e) {
    if (e.altKey && e.key.toLowerCase() === "g") {
        e.preventDefault();
        generateSyntax();
    }
});

document.addEventListener("keydown", function (e) {
    if (e.altKey && e.key.toLowerCase() === "n") {
        e.preventDefault();
        addRow();
    }
});

document.addEventListener("keydown", function (e) {
    if (!(e.altKey && e.key.toLowerCase() === "x")) return;

    const row = e.target.closest("#questionTable tr");
    if (!row) return;

    const fn = row.querySelector(".fnList");
    if (!fn || fn.disabled) return;

    e.preventDefault();

    fn.value = "";
    fn.dispatchEvent(new Event("change"));
});


document.addEventListener("DOMContentLoaded", function () {
    let table = document.getElementById("questionTable");

    // ✅ ADD THIS LINE HERE
    table.addEventListener("change", handleQuestionTypeChange);

});

function handleQuestionTypeChange(e) {
    if (!e.target.classList.contains("qType")) return;

    const row = e.target.closest("tr");
    if (!row) return;

    // 1. Reset error UI
    resetQTypeErrorUI(e.target);

    // 2. Apply QUESTION_FIELD_RULES
    applyFieldRules(row, e.target.value);

    const QTYPE_OTHER = [
    "Single Grid with Other",
    "Single Grid with Oth + NA"
    ];

    const QTYPE_NA = [
        "Single Grid with Oth + NA"
    ];

    const qType = e.target.value;

    // ---- OTHER RESPONSE ----
    const otherInput = row.querySelector(".otherResp");

    if (otherInput) {
        if (QTYPE_OTHER.includes(qType)) {
            otherInput.style.display = "block";
            otherInput.disabled = false;
        } else {
            otherInput.style.display = "none";
            otherInput.value = "";
            otherInput.disabled = true;
        }
    }

    // ---- NA RESPONSE ----
    const naInput = row.querySelector(".naResp");

    if (naInput) {
        if (QTYPE_NA.includes(qType)) {
            naInput.style.display = "block";
            naInput.disabled = false;
        } else {
            naInput.style.display = "none";
            naInput.value = "";
            naInput.disabled = true;
        }
    }

    // 3. Apply function availability
    applyFunctionAvailability(row, e.target.value);

   // ✅ 3.1 AUTO-SELECT FUNCTION (ADD HERE)
    const fnSelect = row.querySelector(".fnList");
    if (fnSelect) {
        if (
        e.target.value === "Single Grid with Other" ||
        e.target.value === "Single Grid with Oth + NA"
      ) {
            fnSelect.value = "single_grid_other";
            fnSelect.disabled = true;
        } else {
            fnSelect.disabled = false;
            if (fnSelect.value === "single_grid_other") {
                fnSelect.value = "";
            }
        }
    }

    // 4. Apply topOrder enable/disable
    applyTopOrderRule(row, e.target.value);

    // 6. Apply GRID auto-prefix logic
    applyGridPrefix(row, e.target.value);

    // Apply termination disable for info type
    applyTerminationRule(row, e.target.value);

    clearRowValidation(row);
}




const QUESTION_FIELD_RULES = {
    "Information": {
        side: false,
        top: false,
        sideOrder: false,
        topOrder: false,
        range: false,
        innerQID: false,
        exclusive: false,
        functions: false
    },

    "Single Select": {
        side: true,
        top: false,
        sideOrder: true,
        topOrder: false,
        range: false,
        innerQID: false,
        exclusive: false,
        functions: true
    },

    "Multi Select": {
        side: true,
        top: false,
        sideOrder: true,
        topOrder: false,
        range: true,
        innerQID: false,
        exclusive: false,
        functions: true
    },

    "Open Text": {
        side: false,
        top: false,
        sideOrder: false,
        topOrder: false,
        range: true,
        innerQID: false,
        exclusive: true,
        functions: true 
    },
    
    "Open Numeric": {
        side: false,
        top: false,
        sideOrder: false,
        topOrder: false,
        range: true,
        innerQID: false,
        exclusive: true,
        functions: true
    },

    "Drop Down": {
        side: true,
        top: false,
        sideOrder: true,
        topOrder: false,
        range: false,
        innerQID: true,
        exclusive: false,
        functions: true
    },
    "Single Select Grid": {
        side: true,
        top: true,
        sideOrder: true,
        topOrder: true,
        range: false,
        innerQID: true,
        exclusive: false,
        functions: true
    },

    "Single Grid with Other": {
        side: true,
        top: true,
        sideOrder: true,
        otherResp: true,
        topOrder: true,
        range: false,
        innerQID: true,
        exclusive: false,
        functions: true
    },

    "Single Grid with Oth + NA": {
        side: true,
        top: true,
        sideOrder: true,
        otherResp: true,
        topOrder: true,
        range: false,
        innerQID: true,
        exclusive: false,
        functions: true
    },


     "Multi Select Grid": {
        side: true,
        top: true,
        sideOrder: true,
        topOrder: true,
        range: true,
        innerQID: true,
        exclusive: false,
        functions: true
    },
    
    "Numeric Grid": {
        side: true,
        top: false,
        sideOrder: true,
        topOrder: true,
        range: true,
        innerQID: true,
        exclusive: false,
        functions: true
    },
    "3D Numeric Grid": {
        side: true,
        top: true,
        sideOrder: true,
        topOrder: true,
        range: true,
        innerQID: true,
        exclusive: false,
        functions: true
    }
};

//--------------For disable the fields as per the question type selection-------------

function resetQTypeErrorUI(select) {
    select.style.border = "1px solid #ced4da";

    const td = select.closest("td");
    if (!td) return;

    const errorSpan = td.querySelector(".error-message");
    if (errorSpan) errorSpan.remove();

    if (document.querySelectorAll(".error-message").length === 0) {
        document.getElementById("alertErrors").style.display = "none";
    }
}


function applyFieldRules(row, qType) {
    const rules = QUESTION_FIELD_RULES[qType];
    if (!rules) return;


    toggle(row.querySelector(".sideResp"), rules.side);
    toggle(row.querySelector(".topResp"), rules.top);
    toggle(row.querySelector(".sideOrder"), rules.sideOrder);
    toggle(row.querySelector(".topOrder"), rules.topOrder);

    const minInp = row.querySelector(".rangeMin");
    const maxInp = row.querySelector(".rangeMax");
    toggleRange(minInp, maxInp, rules.range);

    toggle(row.querySelector(".innerQID"), rules.innerQID);
    toggle(row.querySelector(".exclusiveOpt"), rules.exclusive);
    toggle(row.querySelector(".fnList"), rules.functions);
    if (!rules.functions) {
        const params = row.querySelector(".fnParams");
        if (params) params.innerHTML = "";
    }

}


function toggle(el, enable) {
    if (!el) return;

    el.disabled = !enable;

    if (!enable) {
        el.classList.add("field-disabled");
        if (el.tagName !== "SELECT") el.value = "";
        if (el.tagName === "SELECT") el.selectedIndex = 0;
    } else {
        el.classList.remove("field-disabled");
    }
}

function toggleRange(minInp, maxInp, enable) {
    if (!minInp || !maxInp) return;

    minInp.disabled = !enable;
    maxInp.disabled = !enable;

    if (!enable) {
        minInp.classList.add("field-disabled");
        maxInp.classList.add("field-disabled");
        minInp.value = "";
        maxInp.value = "";
    } else {
        minInp.classList.remove("field-disabled");
        maxInp.classList.remove("field-disabled");
    }
}

const TERMINATION_ALLOWED_TYPES = [
    "Single Select",
    "Multi Select",
    "Open Text",
    "Open Numeric",
    "Drop Down",
    "Single Select Grid",
    "Single Grid with Other",
    "Single Grid with Oth + NA",
    "Multi Select Grid",
    "Numeric Grid",
    "3D Numeric Grid"
];

const TERMINATION_LOGIC_BY_QTYPE = {
    categorical: ["containsAny","answercounteq", "answercountgt", "answercountlt", "custom"],
    numeric: ["equals", "gt", "lt", "range", "custom"],
};

function getTerminationCategory(qType) {

    if (!qType) return null;

    if (
        qType === "Open Text" ||
        qType === "Open Numeric" ||
        qType === "Numeric Grid" ||
        qType === "3D Numeric Grid"
    ) {
        return "numeric";
    }

    if (
        qType === "Single Select" ||
        qType === "Multi Select" ||
        qType === "Drop Down" ||
        qType === "Single Select Grid" ||
        qType === "Single Grid with Other" ||
        qType === "Single Grid with Oth + NA" ||
        qType === "Multi Select Grid"
    ) {
        return "categorical";
    }

    return null;
}



function applyTerminationRule(row, qType) {

    const chk = row.querySelector(".terminationChk");
    const logic = row.querySelector(".terminationLogic");
    const wrapper = row.querySelector(".termination-wrapper");
    const typeSelect = row.querySelector(".terminationType");

    if (!chk || !logic || !wrapper) return;

    // ❌ Termination NOT allowed
    if (!TERMINATION_ALLOWED_TYPES.includes(qType)) {

        chk.checked = false;
        chk.disabled = true;

        wrapper.classList.add("field-disabled");

        logic.value = "";
        logic.style.display = "none";

        if (typeSelect) {
            typeSelect.value = "";
            typeSelect.style.display = "none";
        }

        return;
    }

    // ✅ Termination allowed
    chk.disabled = false;
    wrapper.classList.remove("field-disabled");

    const category = getTerminationCategory(qType);
    const allowedLogics = TERMINATION_LOGIC_BY_QTYPE[category] || [];

    // 🔹 SHOW / HIDE termination logic options instead of disabling
    if (typeSelect) {

        [...typeSelect.options].forEach(opt => {
            if (!opt.value) return;

            opt.style.display = allowedLogics.includes(opt.value)
                ? "block"
                : "none";
        });

        // Reset invalid selection
        if (typeSelect.value && !allowedLogics.includes(typeSelect.value)) {
            typeSelect.value = "";
            logic.value = "";
            logic.style.display = "none";
        }
    }

    // Checkbox unchecked → hide dropdown & logic
    if (!chk.checked) {
        if (typeSelect) {
            typeSelect.value = "";
            typeSelect.style.display = "none";
        }
        logic.value = "";
        logic.style.display = "none";
    }
}



document.getElementById("questionTable").addEventListener("change", function (e) {
    if (!e.target.classList.contains("terminationChk")) return;

    const row = e.target.closest("tr");
    const logicBox = row.querySelector(".terminationLogic");
    const typeSelect = row.querySelector(".terminationType");
    const qID = row.querySelector(".qID")?.value.trim();

if (!logicBox || !typeSelect) return;

if (e.target.checked) {

    // Show dropdown
    typeSelect.style.display = "block";

    // Place cursor inside {}
    setTimeout(() => {
        const pos = logicBox.value.indexOf("{") + 1;
        logicBox.setSelectionRange(pos, pos);
        logicBox.focus();
    }, 0);

} else {

    // Hide & reset everything
    typeSelect.value = "";
    typeSelect.style.display = "none";

    logicBox.value = "";
    logicBox.style.display = "none";
}


});


document.getElementById("questionTable").addEventListener("change", function (e) {

    if (!e.target.classList.contains("terminationType")) return;

    const row = e.target.closest("tr");
    const qID = row.querySelector(".qID").value.trim();
    const logicBox = row.querySelector(".terminationLogic");

    switch (e.target.value) {
        case "containsAny":
            logicBox.value = `ContainsAny(${qID},{})`;
            break;
        case "equals":
            logicBox.value = `${qID}.Response.value = `;
            break;
        case "gt":
            logicBox.value = `${qID}.Response.value > `;
            break;
        case "lt":
            logicBox.value = `${qID}.Response.value < `;
            break;
        case "range":
            logicBox.value = `${qID}.Response.value >=  AND ${qID}.Response.value <= `;
            break;
        case "answercounteq":
            logicBox.value = `Answercount(${qID}) = `;
            break;
        case "answercountgt":
            logicBox.value = `Answercount(${qID}) > `;
            break;
        case "answercountlt":
            logicBox.value = `Answercount(${qID}) < `;
            break;
        case "custom":
            logicBox.value = "";
            break;
    }

    logicBox.style.display = "block";
    logicBox.focus();
});


//-----------------------Functions templates--------------------------

const FunctionRegistry = {

constant_sum: {
  label: "Constant Sum",
  scope: "per_question",
  allowedTypes: ["Numeric Grid", "3D Numeric Grid"],

  validate(ctx) {
    if (!ctx.innerQID) {
      return `Inner Question ID is required for Constant Sum (${ctx.qID})`;
    }
    return null;
  },

  invocation(ctx) {
    return `${ctx.qID}.Validation.Function = "FnConSum_${ctx.qID}"\n`;
  },

  template(ctx) {
    return `
Function FnConSum_${ctx.qID}(Question, IOM, Attempt)

    Dim Tot, iter, innerQ
    Tot = 0

    For Each iter In Question.Categories
     Tot = Tot + Question[iter].${ctx.innerQID}.Response 
    Next

    If Tot <> 100 Then
        Question.Errors.AddNew "ERR10",IOM.Questions("hCustomMsgs").Categories.ERR10.Label
        FnConSum_${ctx.qID} = False
        Exit Function
    End If

End Function`;
  }
},

ranking: {
  label: "Ranking",
  scope: "per_question",

   validate(ctx) {
    if (!ctx.innerQID) {
      return `Inner Question ID is required for Ranking (${ctx.qID})`;
    }
    return null;
  },


  invocation(ctx) {
    return `${ctx.qID}.Validation.Function = "FnRank_${ctx.qID}"\n`;
  },

  template(ctx) {
    return `
Function FnRank_${ctx.qID}(Question,IOM,Attempt)

        If CheckRank(${ctx.qID},"${ctx.innerQID}",${ctx.qID}.Categories.Count,"","",false,IOM) = true then
                IOM.Questions["hCustomMsgs"].Categories.SYS_ERR_RNK.Label.Inserts["INS"].Text = ${ctx.qID}.Categories.Count
                ${ctx.qID}.Errors.AddNew("Errors",IOM.Questions["hCustomMsgs"].Categories.SYS_ERR_RNK.Label)
                FnRank_${ctx.qID} = false
                exit function
        End if
End Function`;
  }
},

word_count: {
  label: "Word Count",
  scope: "per_question",

  validate(ctx) {
    if (!ctx.wordLimit || ctx.wordLimit <= 0) {
      return `Please enter a valid word count for (${ctx.qID})`;
    }
    return null;
  },

  invocation(ctx) {
    return `${ctx.qID}.Validation.Function = "FnWordCount_${ctx.qID}"\n`;
  },

  template(ctx) {
    return `
Function FnWordCount_${ctx.qID}(Question,IOM,Attempt)
        
	FnWordCount_${ctx.qID} = true		
	
	If (Not IsEmpty(Question))  Then
		If WordCount(Question,IOM) < ${ctx.wordLimit}  then 
			Question.Errors.AddNew("Err1",IOM.Questions["hCustomMsgs"].Categories.ERR31.Label)
			FnWordCount_${ctx.qID} = False
			Exit function		
		End if 		
	End if 
End Function`;
  }
},

single_grid_other: {
    label: "Single Grid Other Validation",
    scope: "per_question",
    allowedTypes: [
    "Single Grid with Other",
    "Single Grid with Oth + NA"
    ],


    validate(ctx) {
        return null;
    },

    invocation(ctx) {
        const dimQID = ctx.qID.replace(/_/g, "__");
        const othInputName = `_QPage__${dimQID}_QOTH__${dimQID}`;
        const hasNA = ctx.qType === "Single Grid with Oth + NA" && ctx.naText;

    const validationBlock = hasNA
        ? `
For Each Cat In ${ctx.qID}.Categories
    ${ctx.qID}[Cat].${ctx.innerQID}.Validation.MinValue = 0
    ${ctx.qID}[Cat].${ctx.innerQID}.MustAnswer = False
    ${ctx.qID}[{Others}].${ctx.innerQID}.Categories[..].Style.Control = ControlTypes.ctCheckButton
Next
`
        : `
For Each Cat In ${ctx.qID}.Categories
    If Cat = {Others} Then
        ${ctx.qID}[Cat].${ctx.innerQID}.Validation.MinValue = 0
        ${ctx.qID}[Cat].${ctx.innerQID}.MustAnswer = False
        ${ctx.qID}[Cat].${ctx.innerQID}.Categories[..].Style.Control = ControlTypes.ctCheckButton
    Else
        ${ctx.qID}[Cat].${ctx.innerQID}.Validation.MinValue = 1
        ${ctx.qID}[Cat].${ctx.innerQID}.MustAnswer = True
    End If
Next
`;

        return `
Dim Cat
OTH_${ctx.qID}.MustAnswer = False
${validationBlock}
${ctx.qID}.Banners.AddNew("jsOther","<script type=""text/javascript""> $(document).ready(function()&#123; $('#oth1').html($('input[name=${othInputName}]').detach()); &#125;)</script>")
Page_${ctx.qID}.${ctx.qID}.Validation.Function = "FnCheck${ctx.innerQID}"\n`;
    },

    template(ctx) {
       
        const hasNA = ctx.qType === "Single Grid with Oth + NA" && ctx.naText;

        const naValidationBlock = hasNA ? `
    Dim Tot, iter, Tot1
    Tot = 0

    For Each iter In Question.Categories
        If iter <> {Others} Then
            If AnswerCount(Question[iter].${ctx.innerQID}) then Tot = Tot + 1
         Else
        	If AnswerCount(Question[iter].${ctx.innerQID}) then Tot1 = Tot1 + 1
        End if
    Next

    If Tot1 > 0 And AnswerCount(IOM.Questions["${ctx.qID}_NA"]) > 0 Then
        Question.Errors.AddNew("ERR30", IOM.Questions["hCustomMsgs"].Categories.ERR30.Label)
        FnCheck${ctx.innerQID} = False
        Exit Function
    End If

    If (Tot < Question.Categories.count - 1) And AnswerCount(IOM.Questions["${ctx.qID}_NA"]) = 0 Then
        Question.Errors.AddNew("ERR31", IOM.Questions["hCustomMsgs"].Categories.ERR31.Label)
        FnCheck${ctx.innerQID} = False
        Exit Function
    End If
` : "";


        return `
Function FnCheck${ctx.innerQID}(Question,IOM,Attempt)

    Dim OTH_${ctx.qID}
    Set OTH_${ctx.qID} = IOM.Questions["OTH_${ctx.qID}"]
    ${naValidationBlock}    
    If AnswerCount(Question[{Others}].${ctx.innerQID}) = 0 And Not IsEmpty(OTH_${ctx.qID}) Then
        Question.Errors.AddNew("Error1",IOM.Questions["hCustomMsgs"].Categories.ERR14.Label)
        FnCheck${ctx.innerQID} = False
        Exit Function
    End If

    If AnswerCount(Question[{Others}].${ctx.innerQID}) > 0 And IsEmpty(OTH_${ctx.qID}) Then
        Question.Errors.AddNew("Error1",IOM.Questions["hCustomMsgs"].Categories.ERR13.Label)
        FnCheck${ctx.innerQID} = False
        Exit Function
    End If
    
    FnCheck${ctx.innerQID} = True
End Function
`;
    }
},

custom_example: {
  label: "custom example",
  scope: "per_question",

  validate(ctx) {
        return null;
  },

  invocation(ctx) {
    return `${ctx.qID}.Validation.Function = "FnCustom_${ctx.qID}"\n`;
  },

  template(ctx) {
    return `
Function FnCustom_${ctx.qID}(Question,IOM,Attempt)
        
    FnCustom_${ctx.qID} = true		
	
    If (write you logic here)  Then
        Question.Errors.AddNew("Err1",IOM.Questions["hCustomMsgs"].Categories.ERR31.Label)
        FnCustom_${ctx.qID} = False
        Exit function		
    End if 
End Function`;
  }
}
 
};

const DEFAULT_FUNCTIONS = ["custom_example"];

const FUNCTION_BY_QTYPE = {
    "Open Text": ["word_count", "custom_example"],

    "Numeric Grid": ["ranking", "constant_sum", "custom_example"],
    "3D Numeric Grid": ["ranking", "constant_sum", "custom_example"],
    "Single Grid with Other": ["single_grid_other"],
    "Single Grid with Oth + NA": ["single_grid_other"]
};

function applyFunctionAvailability(row, qType) {
    const fnSelect = row.querySelector(".fnList");
    if (!fnSelect) return;

    //const allowedFunctions = FUNCTION_BY_QTYPE[qType] || [];
    const allowedFunctions = FUNCTION_BY_QTYPE[qType] || DEFAULT_FUNCTIONS;

    // Enable / disable options
    [...fnSelect.options].forEach(opt => {
        if (!opt.value) return; // "Select a function"

        opt.disabled = !allowedFunctions.includes(opt.value);
    });

    // Reset selection if current value is not allowed
    if (fnSelect.value && !allowedFunctions.includes(fnSelect.value)) {
        fnSelect.value = "";
    }

    // Hide word count input if not applicable
    const wordInput = row.querySelector(".fnWordCount");
    if (wordInput) {
        if (allowedFunctions.includes("word_count")) {
            // visibility handled by fnList change listener
        } else {
            wordInput.style.display = "none";
            wordInput.value = "";
        }
    }
}


document.getElementById("questionTable").addEventListener("change", function (e) {
    if (!e.target.classList.contains("fnList")) return;

    const row = e.target.closest("tr");
    const fnId = e.target.value;

    const wordInput = row.querySelector(".fnWordCount");

    // Hide all function params first
    if (wordInput) {
        wordInput.style.display = "none";
        wordInput.value = "";
    }

    // Show only for Word Count
    if (fnId === "word_count" && wordInput) {
        wordInput.style.display = "block";
        wordInput.focus();
    }
});


function applyFunctionFromRegistry(row, qID, functionDefinitions) {

    const fnId = row.querySelector(".fnList")?.value;
    if (!fnId) return "";

    const fn = FunctionRegistry[fnId];
    if (!fn) return "";

    const context = {
        qID,
        qType: row.querySelector(".qType").value,
        innerQID: row.querySelector(".innerQID")?.value.trim() || "",
        otherText: row.querySelector(".otherResp")?.value.trim() || "",
        naText: row.querySelector(".naResp")?.value.trim() || "",
        wordLimit: parseInt(
            row.querySelector(".fnWordCount")?.value || "0",
            10
        ),
        row
    };



    // validate
    if (fn.allowedTypes && !fn.allowedTypes.includes(context.qType)) {
        throw new Error(`${fn.label} is not allowed for ${context.qType} (${qID})`);
    }

    const error = fn.validate(context);
    if (error) throw new Error(error);

    // routing
    const routing = fn.invocation(context);

    // function generation
    if (fn.scope === "per_question") {
        const fnName = routing.match(/"([^"]+)"/)[1];
        if (!functionDefinitions.has(fnName)) {
            functionDefinitions.set(fnName, fn.template(context));
        }
    }

    return routing;
}


function applyTopOrderRule(row, qType) {
    const topOrder = row.querySelector(".topOrder");
    if (!topOrder) return;

    topOrder.disabled = !qType.includes("Grid");
}



function isGridType(qType) {
    return qType && qType.includes("Grid");
}

function getBaseQID(qID) {
    return qID.replace(/^GRID_/, "").trim();
}


function applyGridPrefix(row, qType) {
    const qIDInput = row.querySelector(".qID");
    const innerInput = row.querySelector(".innerQID");
    if (!qIDInput) return;

    if (qType.includes("Grid")) {
        if (qIDInput.value.trim() === "") {
            qIDInput.value = "GRID_";
            qIDInput.dataset.autoGrid = "true";
            qIDInput.focus();
        }
    } else {
        if (qIDInput.dataset.autoGrid === "true") {
            qIDInput.value = qIDInput.value.replace(/^GRID_/, "");
            delete qIDInput.dataset.autoGrid;
        }
        if (innerInput) innerInput.value = "";
    }
}



document.getElementById("questionTable").addEventListener("blur", function (e) {
    if (!e.target.classList.contains("qID")) return;

    const row = e.target.closest("tr");
    const qType = row.querySelector(".qType")?.value;
    const innerInput = row.querySelector(".innerQID");

    if (!isGridType(qType)) return;
    if (!innerInput) return;

    // Do NOT override manual edits
    if (innerInput.dataset.userEdited === "true") return;

    const qID = e.target.value.trim();
    if (!qID) return;

    innerInput.value = getBaseQID(qID);

}, true); // capture phase is important

document.getElementById("questionTable").addEventListener("input", function (e) {
    if (!e.target.classList.contains("innerQID")) return;

    e.target.dataset.userEdited = "true";
});

// For updating the Row number 
function updateRowNumbers() {
    const rows = document.querySelectorAll("#questionTable tbody tr");

    rows.forEach((row, index) => {
        const badge = row.querySelector(".row-number");
        if (badge) {
            badge.textContent = index + 1;
        }
    });
}

document.addEventListener("DOMContentLoaded", function () {
    updateRowNumbers();
});


// For adding the new row 
document.addEventListener("DOMContentLoaded", function () {
    function addRow() {
    const tbody = document.querySelector("#questionTable tbody");
    const row = tbody.insertRow();

    row.innerHTML = getEmptyRowHTML();

    row.querySelector(".innerQID").dataset.userEdited = "false";

    updateRowNumbers();
}


//For remove the added Row
function removeRow(button) {
    let row = button.parentNode.parentNode;
    row.parentNode.removeChild(row);
    updateRowNumbers();
}   
    
document.getElementById("questionTable").addEventListener("input", function (e) {
e.target.style.border = "1px solid #ced4da";
});


function clearRowValidation(row) {
    row.querySelectorAll("input, textarea, select").forEach(el => {
        el.style.border = "1px solid #ced4da";
    });
}


function getFieldValue(row, field) {
    const el = row.querySelector("." + field);
    if (!el) return "";

    if (el.tagName === "TEXTAREA" || el.tagName === "INPUT") {
        return el.value.trim();
    }
    if (el.tagName === "SELECT") {
        return el.value;
    }
    return "";
}

//---Make the fields mandatory as per the question type
const QUESTION_MANDATORY_RULES = {
    "Information": ["qID", "qText"],

    "Single Select": ["qID", "qText", "sideResp"],
    "Multi Select": ["qID", "qText", "sideResp", "rangeMin"],

    "Open Text": ["qID", "qText", "rangeMin"],
    "Open Numeric": ["qID", "qText", "rangeMin", "rangeMax"],

    "Drop Down": ["qID", "innerQID", "qText", "sideResp"],

    "Single Select Grid": ["qID", "innerQID", "qText", "sideResp", "topResp"],
    "Single Grid with Other": ["qID", "innerQID", "qText", "sideResp", "otherResp", "topResp"],
    "Single Grid with Oth + NA": ["qID", "innerQID", "qText", "sideResp", "otherResp","naResp", "topResp"],
    "Multi Select Grid": ["qID", "innerQID", "qText", "sideResp", "topResp", "rangeMin"],

    "Numeric Grid": ["qID", "innerQID", "qText", "sideResp", "rangeMin", "rangeMax"],
    "3D Numeric Grid": ["qID", "innerQID", "qText", "sideResp", "topResp", "rangeMin", "rangeMax"]
};

const FIELD_LABELS = {
    qID: "Question ID",
    innerQID: "Inner Question ID",
    qText: "Question Text",
    sideResp: "Row Responses",
    otherResp: "Other response label",
    naResp: "NA response label",
    topResp: "Column Responses",
    exclusiveOpt: "Codes Option",
    rangeMin: "Range Min",
    rangeMax: "Range Max",
    fnList: "Function"
};


function validateMandatoryFields(row) {

    const qType = row.querySelector(".qType")?.value;
    if (!qType) return ["Question Type is required"];

    const mandatory = QUESTION_MANDATORY_RULES[qType] || [];
    const errors = [];

    // Clear old validation
    row.querySelectorAll("input, textarea, select").forEach(el => {
        el.style.border = "1px solid #ced4da";
    });

    mandatory.forEach(field => {

        const el = row.querySelector("." + field);
        if (!el || el.disabled) return;

        const value = getFieldValue(row, field);

        if (!value) {
            const label = FIELD_LABELS[field] || field;
            errors.push(`${label}`);
            el.style.border = "2px solid red";
        }
    });

    return errors;
}



const SEPARATOR = "''---------------------------------------------------------------------------------------\n";

//---Main function to Generate Syntax 
function generateSyntax() {
    let functionDefinitions = new Map();
    let output = "";
    let routingOutput = "";  
    let rows = document.querySelectorAll("#questionTable tbody tr");
    let alertBox = document.getElementById("alertErrors");
        
    // ===== Mandatory field validation START =====
    let validationErrors = [];
    let rowIndex = 1;

    rows.forEach(row => {
        const errs = validateMandatoryFields(row);
        if (errs.length > 0) {
            validationErrors.push(
                `Row ${rowIndex}: Missing ${errs.join(", ")}`
            );
        }
        rowIndex++;
    });

    if (validationErrors.length > 0) {
        alertBox.innerHTML = validationErrors.join("<br>");
        alertBox.style.display = "block";
        return; // ⛔ STOP generation
    }
    // ===== Mandatory field validation END =====


    let qIDSet = new Set();
    let hasError = false;
    
    // Hide and clear previous errors
    alertBox.style.display = "none"; 
    alertBox.innerHTML = ""; 

    rows.forEach(row => {
        let qType = row.querySelector(".qType");
        let errorSpan = row.querySelector(".error-message");

        // Reset styles before validation
        qType.style.border = "1px solid #ced4da"; 

        if (!qType.value) {
            hasError = true;
            qType.style.border = "2px solid red"; // Add red border

            // Add or update error message
            if (!errorSpan) {
                errorSpan = document.createElement("span");
                errorSpan.className = "error-message";
                errorSpan.style.color = "red";
                errorSpan.style.marginLeft = "10px";
                row.querySelector("td").appendChild(errorSpan);
            }
            errorSpan.textContent = "Please select a Question Type";
        } else {
            if (errorSpan) {
                errorSpan.remove(); // Remove error if fixed
            }
        }
    });

    if (hasError) {
        alertBox.innerHTML = "Please fix the errors highlighted in red.";
        alertBox.style.display = "block";
        return; 
    }


    //''''''''''''''''''''''''''''''''''''''''''''''''''''''''''''''''''''''''''

    output += `''Here are the Metadata section for all Questions: \n\n`;

    for (let row of rows) {
        let qType = row.querySelector(".qType").value;
        let qID = row.querySelector(".qID").value.trim();
        let innerQID = row.querySelector(".innerQID").value.trim();
        let qText = row.querySelector(".qText").value;
        let sideResp = row.querySelector(".sideResp").value.split("\n").filter(Boolean);
        let topResp = row.querySelector(".topResp").value.split("\n").filter(Boolean);
        let sideOrder = row.querySelector(".sideOrder")?.value || "";
        let topOrder  = row.querySelector(".topOrder")?.value || "";
        let exclusiveOpt = row.querySelector(".exclusiveOpt").value.trim();
        let min = row.querySelector(".rangeMin")?.value.trim();
        let max = row.querySelector(".rangeMax")?.value.trim();
        let err = document.getElementById("alertErrors");
        
        
        // Validate Question ID uniqueness
        if (qIDSet.has(qID)) {
            err.innerText = `Error: Duplicate Question ID found - "${qID}". Each Question ID must be unique.`
            err.style.display = "block";
            return;
        } else {
            err.style.display = "none";
            qIDSet.add(qID);
        }

        let range = "";
        if (min || max) {
            range = `${min || 1}..${max || ""}`;
        }

        if (min && max && Number(min) > Number(max)) {
            alert(`Range Min cannot be greater than Max (${qID})`);
            return;
        }

        // Add HTML bold and italic detection
        qText = convertTextFormatting(qText);

        // Here are the side and top responses
        let responseMap = generatePrecodedResponses(sideResp);
        let topResponseMap = generatePrecodedResponses(topResp);

        // Here are the row and column order
        const sideSuffix = sideOrder ? ` ${sideOrder}` : "";
        const topSuffix  = topOrder ? ` ${topOrder}` : "";

        const otherText = row.querySelector(".otherResp")?.value.trim();
        const naText = row.querySelector(".naResp")?.value.trim();
        const hasOther = !!otherText;

        switch (qType) {
            case "Information":
                output += `${qID} "${qText}" info;\n\n`;
                break;

            case "Single Select":
                
                output += `${qID} "${qText}"\n    categorical[1..1]\n    {\n        ${responseMap}\n    }${sideSuffix};\n\n`;
                
                break;

            case "Multi Select":
                output += `${qID} "${qText}"\n    categorical[${range || "1.."}]\n    {\n        ${responseMap}\n    }${sideSuffix};\n\n`;
                break;
                
            case "Open Text":
                output += `${qID} "${qText}"\n    style(\n        Control(\n            Type = "MultiLineEdit"\n        )\n    )\ntext [${range || "1.."}]\n`;
                // Check if the exclusive option field is not blank and add the 'codes' block
                if (exclusiveOpt && exclusiveOpt.trim() !== "") {
                    output += `\ncodes(\n    {\n        _Exclusive "${exclusiveOpt}" NA\n    } );\n\n`;
                } else {
                    output += ";"; // Add semicolon if no codes block
                }
                break;
                
            case "Open Numeric":
                output += `${qID} "${qText}"\n    style(\n        Width = "3em"\n    )\n    long [${range || "1.."}] ;\n\n`;
                break;
                
            case "Drop Down":
                output += `${qID} "${qText}"\n    style(\n        Control(\n            Type = "DropList"\n        )\n    )\n    categorical [1..1]\n    {\n        ${innerQID} "Please select"\n        {\n        ${responseMap}\n        }\n    }${sideSuffix};\n\n`;
                break;
                
            case "Single Select Grid":
                output += `${qID} "${qText}" loop\n{\n        ${responseMap}\n}${sideSuffix} fields -\n(\n     ${innerQID} ""\n    categorical [1..1]\n    {\n        ${topResponseMap}\n    }${topSuffix};\n) expand grid;\n\n`;
                break;

            case "Multi Select Grid":
                output += `${qID} "${qText}" loop\n{\n        ${responseMap}\n}${sideSuffix} fields -\n(\n    ${innerQID}""\n    categorical [${range || "1.."}]\n    {\n        ${topResponseMap}\n    }${topSuffix};\n) expand grid;\n\n`;
                break;

            case "Numeric Grid":
                output += `${qID} "${qText}" loop\n{\n        ${responseMap}\n}${sideSuffix} fields -\n(\n    ${innerQID} ""\n        style(\n            Width = "3em"\n        )\n        Long [${range || "1.."}]\n) expand grid;\n\n`;
                break;

            case "3D Numeric Grid":
                output += `${qID} "${qText}" loop\n{\n        ${responseMap}\n}${sideSuffix} fields -\n(\n    ${innerQID} "" loop\n    {\n        ${topResponseMap}\n   }${topSuffix} fields -\n    (\n        ${innerQID}_Num ""\n            style(\n                Width = "3em"\n            )\n            Long [${range || "1.."}]\n    ) expand grid;\n) expand grid;\n\n`;
                break;

            case "Single Grid with Other": 

                responseMap = generatePrecodedResponses(sideResp);

                if (hasOther) {
                    responseMap += `,\n       Others "${otherText} <div id='oth1'></div>" fix`;
                }

                output += `${qID} "${qText}" loop\n {\n       ${responseMap}\n}${sideSuffix} fields -\n(\n     ${innerQID} ""\n    categorical [1..1]\n    {\n        ${topResponseMap}\n    }${topSuffix};\n) expand grid;\n\n`;

                if (hasOther) {
                output += `OTH_${qID} "<!--Stores Other (specify) from ${qID}-->"\nstyle(\n    Control(\n        Type = "SingleLineEdit"\n    )\n)\ntext;\n\nPage_${qID} ""\nPage(\n    ${qID},\n    OTH_${qID}\n);\n`;
                }

                break;

            case "Single Grid with Oth + NA": 

                responseMap = generatePrecodedResponses(sideResp);

                if (hasOther) {
                    responseMap += `,\n       Others "${otherText} <div id='oth1'></div>" fix`;
                }

                output += `${qID} "${qText}" loop\n {\n       ${responseMap}\n}${sideSuffix} fields -\n(\n     ${innerQID} ""\n    categorical [1..1]\n    {\n        ${topResponseMap}\n    }${topSuffix};\n) expand grid;\n\n`;

                if (hasOther) {
                output += `OTH_${qID} "<!--Stores Other (specify) from ${qID}-->"\nstyle(\n    Control(\n        Type = "SingleLineEdit"\n    )\n)\ntext;\n\n${qID}_NA ""\ncategorical\n{\n    _NA "${naText}"\n};\n\nPage_${qID} ""\nPage(\n    ${qID},\n    OTH_${qID},\n    ${qID}_NA\n);\n`;
                }

                break;
        }
        
        output += SEPARATOR;

    }


    // --- Build routing output and collect used functions ---
    routingOutput += "''Here are the routing sections of all questions:\n\n";

    for (let row of rows) {

        let qID = row.querySelector(".qID").value.trim();
        let qType = row.querySelector(".qType").value;

        // 🔹 APPLY FUNCTION HERE
        try {
            routingOutput += applyFunctionFromRegistry(row, qID, functionDefinitions);
            } catch (e) {
                alert(e.message);
            return;
        }
        

        // 🔹 NORMAL ROUTING
        if (qType === "Information") {
            routingOutput += `ShowQuestionNo(IOM, "${qID}")\n${qID}.Show()\n\n`;
        } else {

                const isTerminate = row.querySelector(".terminationChk")?.checked;
                const termLogic  = row.querySelector(".terminationLogic")?.value.trim();

                if (isTerminate && !termLogic) {
                    alert(`Please enter termination logic for (${qID})`);
                    return;
                }

                const askTarget =
                qType === "Single Grid with Other" || qType === "Single Grid with Oth + NA"
                    ? `Page_${qID}.Ask()`
                    : `${qID}.Ask()`;

                if (isTerminate) {
                    routingOutput +=`ShowQuestionNo(IOM, "${qID}")\n${askTarget}\nIf (${termLogic}) Then\n    MRK_QSCREEN = MRK_QSCREEN + {${qID}}\n    ShowTest(IOM, MRK_QSCREEN, "")\n    If ContainsAny(QSCREEN, {SQUIT}) Then QSCREEN.Response = {${qID}}\n    GoTo TERMINATE\nEnd If\n\n`;
                } else {
                    routingOutput += `ShowQuestionNo(IOM, "${qID}")\n${askTarget}\n\n`;
                    }
            }
            routingOutput += SEPARATOR;
    }


    // --- Append dummy function definitions for each used function (once each) ---
    if (functionDefinitions.size > 0) {
        routingOutput += "\n\n''Generated Functions\n";
        routingOutput += Array.from(functionDefinitions.values()).join("\n\n");
    }

    // --- For showing metadata and routing output
    document.getElementById("metadataOutput").textContent = output;
    document.getElementById("routingOutput").textContent = routingOutput;

    // --- final output and show download button if output not empty ---
    let meta = document.getElementById("metadataOutput").innerText.trim();
    let route = document.getElementById("routingOutput").innerText.trim();

    if (meta || route) {
        document.getElementById("downloadBtn").style.display = "inline-block";
    }

} // Question Generation function ends here


// Function to detect and replace bold and italic text
function convertTextFormatting(text) {
    // Replace bold and italic text with HTML tags
    text = text.replace(/\*\*(.*?)\*\*/g, "<b>$1</b>");  // Detect **bold** text
    text = text.replace(/\*(.*?)\*/g, "<i>$1</i>");  // Detect *italic* text
    text = text.replace(/__(.*?)__/g, "<u>$1</u>"); // Replace __underline__ with <u> 
    text = text.replace(/\n(?!$)/g, "<br/>"); // Replace newline characters with <br> for line breaks
    text = text.replace(/\s+$/, ""); 
    return text;
}

function capFirst(str) {
    return str.charAt(0).toUpperCase() + str.slice(1);
}


function generatePrecodedResponses(responses) {
    let precodeMap = new Map();
    let wordCounts = new Map(); // VBA-style first word counter

    const exclusiveMapping = {
        "none of those": ["None", "NA"],
        "none of the above": ["None", "NA"],
        "i did not receive any vaccines": ["DidNot", "NA"],
        "i don’t know": ["DontKnow", "DK"],
        "don't know": ["DontKnow", "DK"],
        "prefer not to say": ["PreferNot", "REF"],
        "refuse to answer": ["PreferNot", "REF"]
        
    };

    const blockedPrecodedWords = new Set([
        // VB keywords
        "if","then","else","end","for","next","do","loop","select","case",
        "dim","set","function","sub","and","or","not","mod","exit","goto","with",
        // weak fillers
        "the","a","an","of","to","in","on","at","by","from","as","is","are",
        "was","were","be","been","this","that","these","those"
    ]);


   const openTextKeywords = ["other", "please specify"];

    responses.forEach(response => {
    response = response.trim();

    let responseLower = response.toLowerCase();
    let key = "";
    let assignedCode = "";
    let isExclusive = false;
    let isOpenText = false;


        // Exclusive logic stays same
        for (let phrase in exclusiveMapping) {
            if (responseLower.includes(phrase)) {
                [key, assignedCode] = exclusiveMapping[phrase];
                isExclusive = true;
                break;
            }
        }

        // Open text logic stays same
        if (!isExclusive && openTextKeywords.some(k => responseLower.includes(k))) {
            key = "OtherRes";
            assignedCode = "other";
            isOpenText = true;
        }

        // VBA-style first word logic
        if (!key) {

            let words = response.split(/\s+/);
            let firstWord = "";
            let counterKey = "";

            for (let w of words) {
                let cleaned = w.replace(/[^a-zA-Z]/g, "");
                let compare = cleaned.toLowerCase();

                if (cleaned.length > 1 && !blockedPrecodedWords.has(compare)) {
                    firstWord = cleaned;
                    counterKey = compare;
                    break;
                }
            }

            if (!firstWord) {
                key = `Resp_${precodeMap.size + 1}`;
            } else {
                if (wordCounts.has(counterKey)) {
                    let count = wordCounts.get(counterKey) + 1;
                    wordCounts.set(counterKey, count);
                    key = `${capFirst(firstWord)}_${count}`;
                } else {
                    wordCounts.set(counterKey, 1);
                    key = capFirst(firstWord);
                }
            }
        }

        let formattedResponse = `${key} "${response}"`;

        if (isExclusive || isOpenText) formattedResponse += ` ${assignedCode}`;

        precodeMap.set(precodeMap.size, formattedResponse);

    });

    return Array.from(precodeMap.values()).join(", \n        ");
}

    window.addRow = addRow;
    window.removeRow = removeRow;
    window.generateSyntax = generateSyntax;
});

function downloadSyntax() {
   // let syntaxContent = document.getElementById("output").innerText.trim();
   let syntaxContent =
    document.getElementById("metadataOutput").innerText.trim() +
    "\n\n" +
    document.getElementById("routingOutput").innerText.trim();

    let errorMessageDiv = document.getElementById("error-message");

    if (!syntaxContent) {
        errorMessageDiv.innerText = "No syntax generated to download!";
        errorMessageDiv.style.display = "block"; // Show error message
        return;
    } else {
        errorMessageDiv.style.display = "none"; // Hide error message if no error
    }

    let confirmDownload = confirm("Are you sure you want to download the file?");
    if (!confirmDownload) return;

    let blob = new Blob([syntaxContent], { type: "text/plain" });
    let a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = "generated_syntax.txt";

    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(a.href);
}

// Attach event listener
document.addEventListener("DOMContentLoaded", function () {
    let downloadBtn = document.getElementById("downloadBtn");
    if (downloadBtn) {
        downloadBtn.addEventListener("click", downloadSyntax);
    }
});

//'''''''''''''''''''''''''''''''''''''''''''''''''''''''''''''''''''''''''''''''''''''''''''''''''''''''''''''''
//AI Integration below

document.getElementById("uploadBtn").addEventListener("click", async () => {
 
        const fileContent = await window.electronAPI.selectFile();
 
        if (!fileContent) {
        alert("No file selected or failed to read file.");
        return;
    }

    document.getElementById("fileContent").textContent = fileContent;
});

document.getElementById("generateBtn").addEventListener("click", async () => {
    const fileContent = document.getElementById("fileContent").textContent;

    if (!fileContent.trim()) {
        alert("Please upload a file first.");
        return;
    }

    document.getElementById("progressContainer").style.display = "block";
    updateProgress(10);

    try {
        const aiData = await window.electronAPI.generateSyntaxAI(fileContent);
        console.log(aiData);

        updateProgress(50); // Processing
        

        if (!aiData || aiData.length === 0) {
            alert("No questions detected in the file.");
            return;
        }

        populateTable(aiData); // ✅ Fill table dynamically

        updateProgress(100);
        setTimeout(() => document.getElementById("progressContainer").style.display = "none", 1000);
    } catch (error) {
        console.error("AI Request Failed:", error);
        document.getElementById("output").textContent = "⚠️ AI request failed. Please try again.";
    }
});


//this function to update progress dynamically
function updateProgress(value) {
    const progressBar = document.getElementById("progressBar");
    progressBar.style.width = value + "%";
    progressBar.textContent = value + "%";
}

if (window.electronAPI && window.electronAPI.onProgressUpdate) {
    window.electronAPI.onProgressUpdate((value) => {
        updateProgress(value);
    });
}



function populateTable(aiData) {
    const tableBody = document.querySelector("#questionTable tbody");
    tableBody.innerHTML = "";

    aiData.forEach(item => {
        const row = document.createElement("tr");
        row.innerHTML = getEmptyRowHTML();

        // 🔒 Mark row as AI-filled
        row.dataset.aiFilled = "true";
        row.dataset.userEdited = "false";

        // ---------------- BASIC FIELDS ----------------
        row.querySelector(".qType").value = item.question_type || "";
        row.querySelector(".qID").value = item.question_id || "";
        row.querySelector(".innerQID").value = item.inner_question_id || "";
        row.querySelector(".qText").value = item.question_text || "";

        row.querySelector(".sideResp").value =
            Array.isArray(item.side_responses) ? item.side_responses.join("\n") : "";

        row.querySelector(".topResp").value =
            Array.isArray(item.top_responses) ? item.top_responses.join("\n") : "";

        // ---------------- RANGE ----------------
        row.querySelector(".rangeMin").value = item.range?.min || "";
        row.querySelector(".rangeMax").value = item.range?.max || "";

        // ---------------- ORDER ----------------
        row.querySelector(".sideOrder").value = item.order?.side || "";
        row.querySelector(".topOrder").value = item.order?.top || "";

        // ---------------- EXCLUSIVE ----------------
        row.querySelector(".exclusiveOpt").value = item.exclusive_option || "";

        // ---------------- TERMINATION ----------------
        const termChk = row.querySelector(".terminationChk");
        const termType = row.querySelector(".terminationType");
        const termLogic = row.querySelector(".terminationLogic");

        if (item.termination?.enabled) {
            termChk.checked = true;
            termType.value = item.termination.type || "";
            termLogic.value = item.termination.logic || "";
            termType.style.display = "block";
            termLogic.style.display = "block";
        }

        // ---------------- FUNCTION ----------------
        const fnSelect = row.querySelector(".fnList");
        const fnWord = row.querySelector(".fnWordCount");

        if (item.function?.id) {
            fnSelect.value = item.function.id;

            if (item.function.id === "word_count" && item.function.params?.words) {
                fnWord.value = item.function.params.words;
                fnWord.style.display = "block";
            }
        }

        // ---------------- APPLY UI RULES LAST ----------------
        row.querySelector(".qType").dispatchEvent(new Event("change"));

        // ---------------- TRACK USER EDITS ----------------
        row.addEventListener("input", () => {
            row.dataset.userEdited = "true";
        });

        tableBody.appendChild(row);
    });

    updateRowNumbers();
}




function copyMetadata() {
    const text = document.getElementById("metadataOutput").innerText.trim();
    if (!text) return alert("No metadata to copy");

    navigator.clipboard.writeText(text)
        .then(() => alert("Metadata copied"))
        .catch(() => alert("Copy failed"));
}

function copyRouting() {
    const text = document.getElementById("routingOutput").innerText.trim();
    if (!text) return alert("No routing to copy");

    navigator.clipboard.writeText(text)
        .then(() => alert("Routing copied"))
        .catch(() => alert("Copy failed"));
}




