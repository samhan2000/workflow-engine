export function payloadGenerator(
    payloadConfig: Record<string, any>,
    data?: Record<string, any>,
    defaultEmptyValue?: any
): Record<string, any> {
    const payload: Record<string, any> = {};
    let flattenedFormData: any = {};
    if (data) {
        flattenedFormData = flattenObject(data);
    }

    function processValue(value: any): any {
        if (typeof value === 'string') {
            if (value.startsWith('[data[')) {
                const key = value.slice(6, -2);

                const keys = key.split('.');
                let result = flattenedFormData;
                for (const k of keys) {
                    result = result && result[k];
                }

                return result !== undefined && result !== null
                    ? result
                    : defaultEmptyValue !== undefined
                        ? defaultEmptyValue
                        : "";
            }
            return value;
        } else if (Array.isArray(value)) {
            if (value.length > 0) {
                return value;
            }
            return value;
        } else if (typeof value === 'object' && value !== null) {
            return payloadGenerator(value, flattenedFormData, defaultEmptyValue);
        }

        return value;
    }

    for (const key in payloadConfig) {
        payload[key] = processValue(payloadConfig[key]);
    }

    return payload;
}

export function flattenObject(obj: Record<string, any>, prefix = null): Record<string, any> {
    const flattened: Record<string, any> = {};

    if (typeof obj === 'object') {
        for (const key in obj) {
            const newKey: any = key;
            if (typeof obj[key] === 'object' && obj[key] !== null && !Array.isArray(obj[key])) {
                Object.assign(flattened, flattenObject(obj[key], newKey));
            } else {
                flattened[newKey] = obj[key];
            }
        }

        return flattened;
    } else {
        return obj
    }
}

