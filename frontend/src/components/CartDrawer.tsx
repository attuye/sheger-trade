// // src/components/CartDrawer.tsx
// import { Drawer, DrawerContent, DrawerHeader, DrawerTitle } from "@/components/ui/drawer";
// import { Button } from "@/components/ui/button";
// import { useCart } from "@/context/CartContext";
// import { ScrollArea } from "@/components/ui/scroll-area";
// import { useNavigate } from "react-router-dom";

// const CartDrawer = ({ isOpen, onClose }: { isOpen: boolean; onClose: () => void }) => {
//   const { items: cartItems, totalPrice, removeFromCart } = useCart();
//   const navigate = useNavigate();

//   return (
//     <Drawer open={isOpen} onOpenChange={onClose}>
//       <DrawerContent className="p-6 flex flex-col h-[90vh]">
//         <DrawerHeader>
//           <DrawerTitle>Your Cart</DrawerTitle>
//         </DrawerHeader>

//         <ScrollArea className="flex-1 pr-2">
//           {cartItems.length ? (
//             cartItems.map((item) => (
//               <div
//                 key={item.id}
//                 className="flex justify-between items-center py-3 border-b"
//               >
//                 <div>
//                   <p className="font-medium">{item.name}</p>
//                   <p className="text-sm text-muted-foreground">
//                     ETB {item.price} × {item.quantity}
//                   </p>
//                 </div>
//                 <Button
//                   variant="ghost"
//                   size="sm"
//                   onClick={() => removeFromCart(item.id)}
//                 >
//                   Remove
//                 </Button>
//               </div>
//             ))
//           ) : (
//             <p className="text-center text-muted-foreground py-10">
//               Your cart is empty.
//             </p>
//           )}
//         </ScrollArea>

//         <div className="mt-4 border-t pt-4 space-y-3">
//           <div className="flex justify-between text-lg font-semibold">
//             <span>Total:</span>
//             <span>ETB {totalPrice}</span>
//           </div>

//           <Button
//             className="w-full"
//             size="lg"
//             variant="hero"
//             disabled={!cartItems.length}
//             onClick={() => {
//               onClose();
//               navigate("/checkout");
//             }}
//           >
//             Place Order
//           </Button>
//         </div>
//       </DrawerContent>
//     </Drawer>
//   );
// };

// export default CartDrawer;
