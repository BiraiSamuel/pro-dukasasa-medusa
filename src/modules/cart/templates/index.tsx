import ItemsTemplate from "./items"
import Summary from "./summary"
import EmptyCartMessage from "../components/empty-cart-message"
import SignInPrompt from "../components/sign-in-prompt"
import WhatsAppIcon from "../components/whats-app-icon"
import Divider from "@modules/common/components/divider"
import LocalizedClientLink from "@modules/common/components/localized-client-link"
import { HttpTypes } from "@medusajs/types"

const CartTemplate = ({
  cart,
  customer,
}: {
  cart: HttpTypes.StoreCart | null
  customer: HttpTypes.StoreCustomer | null
}) => {
  const generateWhatsAppMessage = () => {
  if (!cart?.items?.length) return ""

  const currency = cart?.region?.currency_code?.toUpperCase() || "KES"

  const itemsList = cart.items
    .map((item) => {
      if (!item) return "" // <- prevent crashing

      const title =
        item.title ||
        item.name ||
        item.product_title ||
        "Unnamed item"

      const qty = item.quantity || item.qty || 1

      // Use whichever price exists
      const lineTotal =
        item.total ??
        item.subtotal ??
        item.unit_price * qty ??
        item.price * qty ??
        0

      return `• ${title} (${qty}x) – ${lineTotal} ${currency}`
    })
    .join("\n")

  // Cart total fallback handling
  const cartTotal =
    cart.total ??
    cart.subtotal ??
    cart.items.reduce(
      (sum, i) =>
        sum +
        ((i?.total ?? i?.subtotal ?? i?.unit_price * i.quantity ?? 0)),
      0
    )

  const total = cartTotal

    const message = `Hello, I would like to place an order:\n\n${itemsList}\n\nTotal: ${total} ${cart.region?.currency_code.toUpperCase()}\n\nPlease assist.`
    
    return encodeURIComponent(message)
  }

  const whatsappNumber = "254707515499" // ← Replace with your WhatsApp business number

  const whatsappLink = `https://wa.me/${whatsappNumber}?text=${generateWhatsAppMessage()}`

  return (
    <div className="py-12">
      <div className="content-container" data-testid="cart-container">
        {cart?.items?.length ? (
          <div className="grid grid-cols-1 small:grid-cols-[1fr_360px] gap-x-40">
            <div className="flex flex-col bg-white py-6 gap-y-6">
              {!customer && (
                <>
                  <SignInPrompt />
                  <Divider />
                </>
              )}
              <ItemsTemplate cart={cart} />

              {/* Buttons Section */}
              <div className="flex flex-col gap-4 pt-4">
                {/* Standard Checkout */}
                <LocalizedClientLink href="/checkout">
                  <button className="w-full bg-black text-white py-3 px-4 rounded hover:bg-gray-800 transition duration-300">
                    Proceed to Checkout
                  </button>
                </LocalizedClientLink>

                {/* WhatsApp Checkout */}
                <a
                  href={whatsappLink}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-full flex items-center justify-center gap-2 border border-green-600 text-green-700 py-3 px-4 rounded hover:bg-green-50 transition duration-300"
                >
                  <WhatsAppIcon size={20} />
                  <span className="font-medium">Checkout via WhatsApp</span>
                </a>
              </div>
            </div>

            {/* Summary Section */}
            <div className="relative">
              <div className="flex flex-col gap-y-8 sticky top-12">
                {cart && cart.region && (
                  <div className="bg-white py-6">
                    <Summary cart={cart as any} />
                  </div>
                )}
              </div>
            </div>
          </div>
        ) : (
          <div>
            <EmptyCartMessage />
          </div>
        )}
      </div>
    </div>
  )
}

export default CartTemplate