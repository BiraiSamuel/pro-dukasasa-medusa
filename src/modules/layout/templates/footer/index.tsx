import { listCategories } from "@lib/data/categories"
import { listCollections } from "@lib/data/collections"
import { Text, clx } from "@medusajs/ui"
import LocalizedClientLink from "@modules/common/components/localized-client-link"
import MedusaCTA from "@modules/layout/components/medusa-cta"

export default async function Footer() {
  const { collections } = await listCollections({ fields: "*products" })
  const productCategories = await listCategories()

  return (
    <>
      {/* Floating "Create your shop" Button (never overlaps Tawk widget) */}
      <div className="fixed right-6 bottom-[100px] z-[999999]">
        <a
          href="https://get.dukasasa.co.ke"
          target="_blank"
          rel="noopener noreferrer"
          className="bg-black text-white px-5 py-3 rounded-full shadow-xl hover:bg-gray-900 transition-all duration-300 flex items-center gap-2"
        >
          <img
            src="https://dukasasa.co.ke/themes/velocity/assets/images/logo-text.png"
            className="w-5 h-5 object-contain"
            alt="Dukasasa"
          />
          <span className="text-sm font-medium">Create Your Shop</span>
        </a>
      </div>

      <footer className="border-t border-ui-border-base w-full mt-20 bg-white">
        <div className="content-container flex flex-col w-full">

          {/* MAIN FOOTER GRID */}
          <div className="py-20 grid grid-cols-1 md:grid-cols-[300px_1fr] gap-14">

            {/* BRAND + TRUST */}
            <div className="flex flex-col">
              <LocalizedClientLink
                href="/"
                className="txt-compact-xlarge-plus text-ui-fg-subtle hover:text-ui-fg-base uppercase tracking-wide"
              >
                Kenya East Klad
              </LocalizedClientLink>

              <div className="mt-6 space-y-2">
                <a
                  href="https://intasend.com/security"
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  <img
                    src="https://intasend-prod-static.s3.amazonaws.com/img/trust-badges/intasend-trust-badge-with-mpesa-hr-dark.png"
                    width="250"
                    alt="IntaSend Secure Payments"
                    className="mx-auto md:mx-0"
                  />
                </a>
                <a
                  href="https://intasend.com/security"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="block text-xs mt-1 text-gray-500 hover:underline text-center md:text-left"
                >
                  Secured by IntaSend Payments
                </a>
              </div>
            </div>

            {/* NAVIGATION GRID */}
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-10">

              {/* PRODUCT CATEGORIES */}
              {productCategories?.length > 0 && (
                <div>
                  <h3 className="txt-small-plus text-ui-fg-base mb-3">
                    Categories
                  </h3>
                  <ul className="space-y-2 text-ui-fg-subtle txt-small">
                    {productCategories.slice(0, 6).map((c) => {
                      if (c.parent_category) return
                      const children =
                        c.category_children?.map((child) => ({
                          name: child.name,
                          handle: child.handle,
                          id: child.id,
                        })) || null

                      return (
                        <li key={c.id}>
                          <LocalizedClientLink
                            href={`/categories/${c.handle}`}
                            className={clx(
                              "hover:text-ui-fg-base",
                              children && "font-medium"
                            )}
                          >
                            {c.name}
                          </LocalizedClientLink>

                          {children && (
                            <ul className="ml-3 mt-1 space-y-1">
                              {children.map((child) => (
                                <li key={child.id}>
                                  <LocalizedClientLink
                                    href={`/categories/${child.handle}`}
                                    className="hover:text-ui-fg-base text-ui-fg-muted"
                                  >
                                    {child.name}
                                  </LocalizedClientLink>
                                </li>
                              ))}
                            </ul>
                          )}
                        </li>
                      )
                    })}
                  </ul>
                </div>
              )}

              {/* COLLECTIONS */}
              {collections?.length > 0 && (
                <div>
                  <h3 className="txt-small-plus text-ui-fg-base mb-3">
                    Collections
                  </h3>
                  <ul className="space-y-2 text-ui-fg-subtle txt-small">
                    {collections.slice(0, 6).map((c) => (
                      <li key={c.id}>
                        <LocalizedClientLink
                          href={`/collections/${c.handle}`}
                          className="hover:text-ui-fg-base"
                        >
                          {c.title}
                        </LocalizedClientLink>
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              {/* DUKASASA SECTION */}
              <div>
                <h3 className="txt-small-plus text-ui-fg-base mb-3 flex items-center gap-2">
                  <img
                    src="https://dukasasa.co.ke/themes/velocity/assets/images/logo-text.png"
                    alt="Dukasasa Logo"
                    className="w-5 h-5 object-contain"
                  />
                  Dukasasa
                </h3>

                <ul className="space-y-3 text-ui-fg-subtle txt-small">

                  <li>
                    <a
                      href="https://get.dukasasa.co.ke"
                      target="_blank"
                      rel="noreferrer"
                      className="block bg-black text-white text-center py-2 px-4 rounded-lg hover:bg-gray-900 transition shadow-sm"
                    >
                      Create your eCommerce shop
                    </a>
                  </li>

                  <li>
                    <a
                      href="https://dukasasa.co.ke/page/help"
                      target="_blank"
                      rel="noreferrer"
                      className="hover:text-ui-fg-base"
                    >
                      Help Center
                    </a>
                  </li>

                  <li>
                    <a
                      href="https://github.com/biraisamuel/pro-dukasasa-medusa"
                      target="_blank"
                      rel="noreferrer"
                      className="hover:text-ui-fg-base"
                    >
                      Source Code
                    </a>
                  </li>

                  <li>
                    <a
                      href="https://github.com/BiraiSamuel"
                      target="_blank"
                      rel="noreferrer"
                      className="hover:text-ui-fg-base"
                    >
                      Developer GitHub
                    </a>
                  </li>
                </ul>
              </div>
            </div>
          </div>

          {/* COPYRIGHT & CTA */}
          <div className="pb-14">
            <div className="flex flex-col md:flex-row items-center justify-between text-ui-fg-muted gap-4">
              <Text className="txt-compact-small text-center md:text-left">
                © {new Date().getFullYear()} Dukasasa. All rights reserved.
              </Text>
              <MedusaCTA />
            </div>

            <div className="mt-5 bg-gray-50 border border-gray-100 py-3 rounded-lg flex items-center justify-center gap-2 text-xs text-gray-500">
              <img
                src="https://dukasasa.co.ke/themes/velocity/assets/images/logo-text.png"
                alt="Dukasasa Commerce"
                className="w-4 h-4 object-contain opacity-70"
              />
              <span>Powered by Dukasasa - Dukafy eCommerce</span>
            </div>
          </div>

        </div>
      </footer>
    </>
  )
}
