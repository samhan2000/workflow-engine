type ComparisonOperator = "===" | "!==" | ">" | "<" | ">=" | "<=" | "includes" | "excludes" | "==" | "!="
type LogicalOperator = "AND" | "OR"
type DynamicValue = string | number | boolean | any

interface AtomicCondition {
    type: 'condition';
    conditionKey: DynamicValue
    operator: ComparisonOperator
    conditionValue: DynamicValue
}

interface ConditionGroupConfig {
    type: 'group'
    operator: LogicalOperator
    conditions: (AtomicCondition | ConditionGroupConfig)[]
}

type FullConditionalConfig = ConditionGroupConfig;
type DataContext = Record<string, any>


/**
 * Validate condit
 * @param conditionConfig - `conditionConfig` accepts and array of objects, where each object specifies a condition
 * Accepts a {condition, statekey, value} property
 * @param globalVariables - `Global state` of the application. Useful when data needs to be taken from State
 * @returns  
 */
export function validateCondition(conditionConfig: any, data?: any) {
    let condKey = getValueFromContext(conditionConfig?.statekey, data)
    let condValue = getValueFromContext(conditionConfig?.value, data)

    // if (typeof condValue == "string" && condValue.includes("[global[")) {
    //     let value = condValue.slice(8, -2)
    //     condValue = getValueFromState(value, globalVariables)
    // }
    // if (typeof condKey == "string" && condKey.includes("[global[")) {
    //     let value = condKey.slice(8, -2)
    //     condKey = getValueFromState(value, globalVariables)
    // }

    switch (conditionConfig.condition) {
        case "EQUALS": return String(condKey) == String(condValue)
        case "STRICTEQUALS": return condKey === condValue
        case "NOTEQUALS": return condKey != condValue
        case "GREATERTHAN": return condKey < condValue
        case "GREATERTHANOREQUALSTO": return condKey <= condValue
        case "LESSTHAN": return condKey > condValue
        case "LESSTHANOREQUALSTO": return condKey >= condValue
        case "INCLUDES": return condKey?.includes(conditionConfig?.value)
        case "NOTINCLUDES": return !condKey?.includes(conditionConfig?.value)

    }
}


/**
 * The function `checkFieldStatus` in TypeScript  validates a field based on specified rules and
 * returns a boolean value.
 * @param {any} status - The `status` parameter in the `checkFieldStatus` function represents the rule that
 * you want to validate. It is an array of rules.
 * Example:
 * [
                        {
                            "statekey": "[global[favLanguage]]",
                            "condition": "EQUALS",
                            "value": "Javascript",
                        },
                        {
                            "statekey": "[global[favLanguage]]",
                            "condition": "INCLUDES",
                            "value": "Javascript",
                            "nextCondition": "OR"
                        },
]
`statekey` maps to the value in the state | Can be a single key or nested key
`condition` refers to the operator you want to validate your rule with
`value` The source of truth !
`nextCondition?` (optional) This helps you to chain multiple conditions

 @returns Boolean
 */
export const checkConditions = (status: any, data?: any) => {
    if (typeof status === 'object' && status?.length > 0) {
        let updatedStatus = true
        updatedStatus = status.reduce((acc: any, curr: any, index: number) => {
            const res = validateCondition(curr, data)

            if (!curr?.nextCondition) return acc || res

            if (curr.nextCondition) {
                switch (curr.nextCondition) {
                    case "AND": return acc && res;
                    case "OR": return acc || res;
                    case "NOT": return !res;
                    case "XOR": return acc !== res;
                    case "NAND": return !(acc && res);
                    case "NOR": return !(acc || res);
                    case "XNOR": return acc === res;
                    default: return res;
                }
            }
        }, false)

        return updatedStatus

    } else {
        return status
    }
}

export function getValueFromContext(
    input: DynamicValue,
    data: DataContext,
): any {
    if (typeof input === "string") {
        if (input.startsWith("[data[") && input.endsWith("]]")) {
            const key = input.slice(6, -2)
            return data?.[key]
        }
    }
    return input
}