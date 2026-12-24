# Food Ordering

Dine-in food ordering for a single restaurant. Customers order from their table without an account and pay outside the system.

## Language

**Customer**:
A person dining at the restaurant who places an **Order**. Always anonymous.
_Avoid_: User, account, member

**Menu Item**:
A dish or drink the restaurant sells at one fixed price.
_Avoid_: Product, food, menu (for a single dish)

**Order**:
A request for one or more **Menu Items**, placed by a **Customer** for one **Table**. Its items are fixed once placed; ordering more creates a new **Order**.
_Avoid_: Cart, bill, transaction

**Order Item**:
One line of an **Order**: a **Menu Item**, the quantity wanted, and the name and price as they were when ordered.
_Avoid_: Order line, order detail

**Item Note**:
Free text on an **Order Item** telling the kitchen how to prepare it, such as "not spicy". Never changes the price.
_Avoid_: Option, modifier, comment

**Table**:
A numbered place in the restaurant where **Customers** sit. One table can have many **Orders** during a meal.
_Avoid_: Seat, desk

**Category**:
A named group of **Menu Items** shown together, such as "Drinks". Every **Menu Item** belongs to exactly one.
_Avoid_: Type, tag, section

**Availability**:
Whether a **Menu Item** can be ordered now. Covers both sold out and permanently discontinued.
_Avoid_: Stock, inventory, deleted

**Order Status**:
How far the kitchen has progressed with a whole **Order**: pending, preparing, served or cancelled. Only a pending **Order** can be cancelled.
_Avoid_: Order state, item status
