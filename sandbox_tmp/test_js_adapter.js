const code = `
function findMaxAverage(nums, k) {
    let sum = 0;
    for (let i = 0; i < k; i++) sum += nums[i];
    let maxSum = sum;
    for (let i = k; i < nums.length; i++) {
        sum += nums[i] - nums[i - k];
        if (sum > maxSum) maxSum = sum;
    }
    return (maxSum / k).toFixed(5);
}
`;

const stdin = '1 12 -5 -6 50 3\n4';

function parseJsArgs(raw, paramCount) {
    const lines = (raw || '').trim().split('\n').map(l => l.trim()).filter(Boolean);
    if (paramCount === 2) {
        if (lines.length >= 2) {
            const nums1 = lines[0].split(/\s+/).map(Number).filter(n => !isNaN(n));
            const nums2 = lines[1].split(/\s+/).map(Number).filter(n => !isNaN(n));
            const v1 = nums1.length > 1 ? nums1 : (nums1.length === 1 ? nums1[0] : lines[0]);
            const v2 = nums2.length === 1 ? nums2[0] : (nums2.length > 1 ? nums2 : lines[1]);
            return [v1, v2];
        } else {
            const allNums = (raw || '').split(/\s+/).map(Number).filter(n => !isNaN(n));
            if (allNums.length === 2) return [allNums[0], allNums[1]];
            if (allNums.length > 2) return [allNums.slice(0, -1), allNums[allNums.length - 1]];
            return [raw, ''];
        }
    } else if (paramCount === 1) {
        const nums = (raw || '').split(/\s+/).map(Number).filter(n => !isNaN(n));
        if (nums.length > 1) return [nums];
        if (nums.length === 1) return [nums[0]];
        return [raw.trim()];
    }
    return [raw.trim()];
}

const fnMatch = code.match(/function\s+([A-Za-z0-9_$]+)\s*\(([^)]*)\)/);
if (fnMatch) {
    const fnName = fnMatch[1];
    const params = fnMatch[2].split(',').map(s => s.trim()).filter(Boolean);
    const args = parseJsArgs(stdin, params.length);
    const wrappedCode = code + `\n;if (typeof ${fnName} === 'function') { const __r = ${fnName}(...${JSON.stringify(args)}); if (__r !== undefined) console.log(__r); }`;
    let out = '';
    const customConsole = { log: (x) => { out += x + '\n'; } };
    new Function('console', wrappedCode)(customConsole);
    console.log('Result from JS:', out.trim());
}
