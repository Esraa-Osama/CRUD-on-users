//~ Assignment 3 ~//

// **** Bonus **** //

let majorityElement = function (numbers) {
  if (numbers.length >= 1 && numbers.length <= 50000) {
    let count = {};
    for (let num of numbers) {
      if (num >= (-10) ** 9 && num <= 10 ** 9) {
        count[num] = (count[num] || 0) + 1;
        if (count[num] > numbers.length / 2) {
          return num;
        }
      } else {
        return "Array numbers must be between -10^9 and 10^9";
      }
    }
    return "No majority element";
  } else {
    return "Array length must be between 1 and 50000";
  }
};

let majorElement1 = majorityElement([2, 2, 1, 1, 1, 2, 2]);
let majorElement2 = majorityElement([3, 3, 3]);
console.log(majorElement1);
console.log(majorElement2);
