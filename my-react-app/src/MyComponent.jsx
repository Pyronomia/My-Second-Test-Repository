import React, { useState } from "react";

function MyComponent() {
  // Usestate returns 2 elements,m a variable and a setter element
  //   const [name, setName] = useState("Guest");
  //   const [age, setAge] = useState(0);

  //   const updateName = () => {
  //     setName("Sinmi");
  //   };
  //   const incrementAge = () => {
  //     setAge(age + 1);
  //   };

  //   return (
  //     <div>
  //       <p>Name: {name}</p>
  //       <button
  //         onClick={updateName}
  //         className="border p-2 bg-amber-50: rounded-sm"
  //       >
  //         Set Name
  //       </button>
  //       <p>Age: {age}</p>
  //       <button
  //         onClick={incrementAge}
  //         className="border p-2 bg-amber-50: rounded-sm"
  //       >
  //         Set Age
  //       </button>
  //     </div>
  //   );

  const [name, setName] = useState("Guest");
  const [comment, setComment] = useState("");
  const [payment, setPayment] = useState("");
  const [shipping, setShipping] = useState("Delivery");

  function handleNameChange(e) {
    setName(e.target.value);
  }
  function handleCommentChange(e) {
    setComment(e.target.value);
  }
  function handlePaymentChange(e) {
    setPayment(e.target.value);
  }
  function handleShippingChange(e) {
    setShipping(e.target.value);
  }
  return (
    <div>
      <input value={name} onChange={handleNameChange} />
      <p>Name: {name}</p>

      <textarea value={comment} onChange={handleCommentChange} />
      <p>Comment: {comment}</p>

      <select value={payment} onChange={handlePaymentChange}>
        <option value="">Select an option</option>
        <option value="Visa">Visa</option>
        <option value="Mastercard">Mastercard</option>
        <option value="Giftcard">Giftcard</option>
      </select>
      <p>Payment: {payment}</p>

      <label>
        <input
          type="radio"
          value="Pick Up"
          checked={shipping === "Pick Up"}
          onChange={handleShippingChange}
        />
        Pick Up
      </label>
      <br />
      <label>
        <input
          type="radio"
          value="Delivery"
          checked={shipping === "Delivery"}
          onChange={handleShippingChange}
        />
        Delivery
      </label>
      <p>Shipping: {shipping}</p>
    </div>
  );
}
export default MyComponent;
