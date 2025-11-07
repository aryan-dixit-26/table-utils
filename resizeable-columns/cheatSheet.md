const obj = { name: "Alice" };

function greet(greeting) {
  console.log(greeting + ", " + this.name);
}

// call - run now, set `this`
greet.call(obj, "Hi");  // "Hi, Alice"

// apply - run now, set `this`, array args
greet.apply(obj, ["Hi"]);  // "Hi, Alice"

// bind - create new function, set `this`
const boundGreet = greet.bind(obj);
boundGreet("Hi");  // "Hi, Alice"