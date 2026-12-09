import { useState, useRef, useEffect, useMemo } from 'react'
import { motion } from 'framer-motion'
import { Mail, Phone, MapPin, Building2, Send, CheckCircle2, ArrowRight, MessageSquare, AlertCircle, Loader2, ChevronDown, Search } from 'lucide-react'
import { COUNTRY_CODES } from '../data/countryCodes'

const DEFAULT_COUNTRY_ISO = 'AE'

const ContactBanner = () => {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    message: '',
    website: ''
  })
  const [countryIso, setCountryIso] = useState(DEFAULT_COUNTRY_ISO)
  const [countryMenuOpen, setCountryMenuOpen] = useState(false)
  const [countryQuery, setCountryQuery] = useState('')
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [submitted, setSubmitted] = useState(false)
  const [error, setError] = useState('')
  const resetTimerRef = useRef(null)
  const countryPickerRef = useRef(null)
  const countrySearchRef = useRef(null)

  const selectedCountry = useMemo(
    () => COUNTRY_CODES.find((c) => c.iso === countryIso) || COUNTRY_CODES.find((c) => c.iso === DEFAULT_COUNTRY_ISO) || COUNTRY_CODES[0],
    [countryIso]
  )

  const filteredCountries = useMemo(() => {
    const q = countryQuery.trim().toLowerCase()
    if (!q) return COUNTRY_CODES
    return COUNTRY_CODES.filter(
      (c) =>
        c.name.toLowerCase().includes(q) ||
        c.iso.toLowerCase().includes(q) ||
        c.dialCode.toLowerCase().includes(q)
    )
  }, [countryQuery])

  useEffect(() => {
    return () => {
      if (resetTimerRef.current) {
        clearTimeout(resetTimerRef.current)
      }
    }
  }, [])

  useEffect(() => {
    if (!countryMenuOpen) return
    countrySearchRef.current?.focus()

    const handleOutsideClick = (event) => {
      if (countryPickerRef.current && !countryPickerRef.current.contains(event.target)) {
        setCountryMenuOpen(false)
      }
    }
    const handleKeyDown = (event) => {
      if (event.key === 'Escape') {
        setCountryMenuOpen(false)
      }
    }

    document.addEventListener('mousedown', handleOutsideClick)
    document.addEventListener('keydown', handleKeyDown)
    return () => {
      document.removeEventListener('mousedown', handleOutsideClick)
      document.removeEventListener('keydown', handleKeyDown)
    }
  }, [countryMenuOpen])

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (isSubmitting) return

    setError('')
    setIsSubmitting(true)

    const trimmedPhone = formData.phone.trim()
    const formattedPhone = trimmedPhone
      ? (trimmedPhone.startsWith('+') ? trimmedPhone : `${selectedCountry.dialCode} ${trimmedPhone}`)
      : ''

    try {
      const endpoint = `${import.meta.env.BASE_URL}api/send-email.php`
      const response = await fetch(endpoint, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Accept: 'application/json',
        },
        body: JSON.stringify({
          ...formData,
          phone: formattedPhone,
        }),
      })

      const result = await response.json().catch(() => ({}))

      if (!response.ok || !result.success) {
        throw new Error(result.error || 'Failed to send your message. Please try again or email connect@madcons.com directly.')
      }

      setSubmitted(true)
      setFormData({ name: '', email: '', phone: '', message: '', website: '' })
      setCountryIso(DEFAULT_COUNTRY_ISO)

      if (resetTimerRef.current) {
        clearTimeout(resetTimerRef.current)
      }
      resetTimerRef.current = setTimeout(() => {
        setSubmitted(false)
      }, 5000)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Something went wrong. Please email connect@madcons.com directly.')
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <section id="contact" className="relative bg-[#FAF5EE] py-20 lg:py-28 text-gray-800 overflow-hidden border-t border-amber-200/60">
      {/* Decorative Background Accents */}
      <div className="absolute top-0 right-0 w-96 h-96 rounded-full bg-[#C88D2B]/10 blur-3xl pointer-events-none" />
      <div className="absolute bottom-0 left-0 w-96 h-96 rounded-full bg-[#1C1E3D]/5 blur-3xl pointer-events-none" />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        
        {/* Section Header (Fade from Top) */}
        <motion.div
          initial={{ opacity: 0, y: -30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.2 }}
          transition={{ duration: 0.7, ease: 'easeOut' }}
          className="text-center space-y-3 max-w-4xl mx-auto mb-14 lg:mb-16"
        >
          <div className="inline-flex items-center justify-center gap-2.5 px-4 sm:px-5 py-2 rounded-full bg-[#C88D2B]/15 border border-[#C88D2B]/40 text-[#C88D2B] text-base sm:text-xl md:text-[22px] font-extrabold tracking-[0.12em] sm:tracking-[0.14em] uppercase">
            <MessageSquare size={18} className="text-[#C88D2B] shrink-0" />
            <span>CONTACT — START A CONVERSATION</span>
          </div>

          <h2 className="text-3xl sm:text-4xl lg:text-[2.5rem] font-extrabold uppercase tracking-tight text-[#0B132B] leading-tight">
            EVERY CHALLENGE IS AN OPPORTUNITY.
            <span className="block text-[#C88D2B] mt-1">
              EVERY OPPORTUNITY BEGINS WITH A CONVERSATION.
            </span>
          </h2>
          
          <div className="w-16 h-1 bg-[#C88D2B] mx-auto rounded-full mt-2" />
        </motion.div>

        {/* Main 2-Column Content Layout */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-start">
          
          {/* Left Column: Narrative Copy & Official Info Cards (Fade from Left) */}
          <motion.div
            initial={{ opacity: 0, x: -50 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true, amount: 0.2 }}
            transition={{ duration: 0.8, ease: 'easeOut' }}
            className="lg:col-span-6 space-y-6"
          >
            
            {/* The Provocative Opening */}
            <div className="space-y-3">
              <h3 className="text-2xl sm:text-[1.75rem] font-extrabold uppercase text-[#0B132B] tracking-tight leading-tight">
                Have a challenge? An idea? An ambitious project?
              </h3>
              <p className="text-gray-700 text-base sm:text-lg leading-relaxed">
                Whether you are looking to improve efficiency, strengthen procurement, manage projects, or rethink your operations, we are ready to explore the right solutions with you.
              </p>
              <p className="text-gray-700 text-base sm:text-lg leading-relaxed">
                We welcome the opportunity to understand your objectives, explore possibilities, and support your next business initiative.
              </p>
              <p className="text-base sm:text-lg font-bold text-[#C88D2B] pt-1">
                Let's talk about possibilities.
              </p>
            </div>

            {/* Official Contact Cards Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 pt-2">
              
              {/* Company Name */}
              <div className="p-4 rounded-xl bg-white border border-amber-200/70 shadow-sm flex items-start gap-3.5 hover:border-[#C88D2B] transition-colors">
                <div className="w-10 h-10 rounded-lg bg-[#FAF3E8] border border-[#C88D2B]/30 flex items-center justify-center text-[#C88D2B] shrink-0">
                  <Building2 size={18} />
                </div>
                <div className="space-y-0.5">
                  <p className="text-xs font-bold text-gray-500 uppercase tracking-wider">
                    COMPANY NAME
                  </p>
                  <p className="text-sm sm:text-base font-extrabold text-[#0B132B]">
                    MADAARIJ <span className="text-[#C88D2B] font-medium">Consulting & Advisory</span>
                  </p>
                </div>
              </div>

              {/* Email */}
              <a
                href="mailto:connect@madcons.com"
                className="p-4 rounded-xl bg-white border border-amber-200/70 shadow-sm flex items-start gap-3.5 hover:border-[#C88D2B] hover:shadow-md transition-all group"
              >
                <div className="w-10 h-10 rounded-lg bg-[#FAF3E8] border border-[#C88D2B]/30 flex items-center justify-center text-[#C88D2B] shrink-0 group-hover:bg-[#C88D2B] group-hover:text-white transition-colors">
                  <Mail size={18} />
                </div>
                <div className="space-y-0.5">
                  <p className="text-xs font-bold text-gray-500 uppercase tracking-wider">
                    EMAIL
                  </p>
                  <p className="text-sm sm:text-base font-extrabold text-[#0B132B] group-hover:text-[#C88D2B] transition-colors">
                    connect@madcons.com
                  </p>
                </div>
              </a>

              {/* Phone */}
              <a
                href="tel:+971522172292"
                className="p-4 rounded-xl bg-white border border-amber-200/70 shadow-sm flex items-start gap-3.5 hover:border-[#C88D2B] hover:shadow-md transition-all group"
              >
                <div className="w-10 h-10 rounded-lg bg-[#FAF3E8] border border-[#C88D2B]/30 flex items-center justify-center text-[#C88D2B] shrink-0 group-hover:bg-[#C88D2B] group-hover:text-white transition-colors">
                  <Phone size={18} />
                </div>
                <div className="space-y-0.5">
                  <p className="text-xs font-bold text-gray-500 uppercase tracking-wider">
                    PHONE
                  </p>
                  <p className="text-sm sm:text-base font-extrabold text-[#0B132B] group-hover:text-[#C88D2B] transition-colors">
                    +971 52 217 2292
                  </p>
                </div>
              </a>

              {/* Location */}
              <div className="p-4 rounded-xl bg-white border border-amber-200/70 shadow-sm flex items-start gap-3.5 hover:border-[#C88D2B] transition-colors">
                <div className="w-10 h-10 rounded-lg bg-[#FAF3E8] border border-[#C88D2B]/30 flex items-center justify-center text-[#C88D2B] shrink-0">
                  <MapPin size={18} />
                </div>
                <div className="space-y-0.5">
                  <p className="text-xs font-bold text-gray-500 uppercase tracking-wider">
                    LOCATION
                  </p>
                  <p className="text-sm sm:text-base font-extrabold text-[#0B132B]">
                    We are in the UAE.
                  </p>
                </div>
              </div>

            </div>

          </motion.div>

          {/* Right Column: Direct Consultation Message Form (Fade from Right) */}
          <motion.div
            initial={{ opacity: 0, x: 50 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true, amount: 0.2 }}
            transition={{ duration: 0.8, ease: 'easeOut' }}
            className="lg:col-span-6"
          >
            <div className="bg-white rounded-2xl sm:rounded-3xl p-6 sm:p-8 lg:p-10 shadow-xl border border-amber-200/70">
              
              <div className="space-y-1.5 pb-4 border-b border-gray-100">
                <p className="text-sm sm:text-base font-bold text-[#C88D2B] uppercase tracking-widest">
                  DIRECT INQUIRY
                </p>
                <h3 className="text-2xl sm:text-[1.75rem] font-extrabold uppercase text-[#0B132B] tracking-tight">
                  Send A Direct Message
                </h3>
                <p className="text-base text-gray-600">
                  Fill in your details below and our advisory consultants will get in touch promptly.
                </p>
              </div>

              {submitted ? (
                <div className="py-12 text-center space-y-3">
                  <div className="w-14 h-14 rounded-full bg-[#C88D2B]/20 text-[#C88D2B] flex items-center justify-center mx-auto">
                    <CheckCircle2 size={32} />
                  </div>
                  <h4 className="text-xl font-bold text-[#0B132B] uppercase">Message Sent Successfully!</h4>
                  <p className="text-sm sm:text-base text-gray-600 max-w-sm mx-auto">
                    Thank you for connecting with MADAARIJ Consulting & Advisory. We will reply to your email shortly.
                  </p>
                </div>
              ) : (
                <form onSubmit={handleSubmit} className="space-y-4 pt-4">
                  {/* Honeypot field for spam protection */}
                  <input
                    type="text"
                    name="website"
                    value={formData.website}
                    onChange={(e) => setFormData({ ...formData, website: e.target.value })}
                    tabIndex={-1}
                    autoComplete="off"
                    aria-hidden="true"
                    className="hidden"
                  />

                  <div>
                    <label className="block text-xs sm:text-sm font-bold text-gray-700 uppercase tracking-wider mb-1.5">
                      Full Name *
                    </label>
                    <input
                      type="text"
                      name="name"
                      required
                      value={formData.name}
                      onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                      placeholder="e.g. Abdullah Al-Mansoor"
                      className="w-full px-4 py-3 rounded-xl border border-gray-200 text-sm sm:text-base focus:outline-none focus:border-[#C88D2B] focus:ring-2 focus:ring-[#C88D2B]/20 transition-all bg-[#FAF8F5]"
                    />
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs sm:text-sm font-bold text-gray-700 uppercase tracking-wider mb-1.5">
                        Corporate Email *
                      </label>
                      <input
                        type="email"
                        name="email"
                        required
                        value={formData.email}
                        onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                        placeholder="e.g. name@company.ae"
                        className="w-full px-4 py-3 rounded-xl border border-gray-200 text-sm sm:text-base focus:outline-none focus:border-[#C88D2B] focus:ring-2 focus:ring-[#C88D2B]/20 transition-all bg-[#FAF8F5]"
                      />
                    </div>
                    <div className="relative" ref={countryPickerRef}>
                      <label className="block text-xs sm:text-sm font-bold text-gray-700 uppercase tracking-wider mb-1.5">
                        Phone Number
                      </label>
                      <div className="flex items-stretch rounded-xl border border-gray-200 bg-[#FAF8F5] focus-within:border-[#C88D2B] focus-within:ring-2 focus-within:ring-[#C88D2B]/20 transition-all">
                        <button
                          type="button"
                          onClick={() => {
                            setCountryQuery('')
                            setCountryMenuOpen((prev) => !prev)
                          }}
                          aria-haspopup="listbox"
                          aria-expanded={countryMenuOpen}
                          aria-label={`Select country calling code (${selectedCountry.name} ${selectedCountry.dialCode})`}
                          className="cursor-pointer flex items-center gap-1 px-2.5 sm:px-3 py-3 border-r border-gray-200 text-xs sm:text-sm font-bold text-[#0B132B] hover:text-[#C88D2B] transition-colors shrink-0 rounded-l-xl"
                        >
                          <span className="text-[11px] font-extrabold text-[#C88D2B] uppercase">{selectedCountry.iso}</span>
                          <span>{selectedCountry.dialCode}</span>
                          <ChevronDown size={14} className={`text-gray-500 transition-transform ${countryMenuOpen ? 'rotate-180' : ''}`} />
                        </button>
                        <input
                          type="tel"
                          name="phone"
                          value={formData.phone}
                          onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                          placeholder="50 123 4567"
                          className="w-full min-w-0 px-3 py-3 bg-transparent text-sm sm:text-base focus:outline-none rounded-r-xl"
                        />
                      </div>

                      {countryMenuOpen && (
                        <div className="absolute left-0 right-0 sm:left-auto sm:right-0 mt-1.5 sm:w-72 bg-white rounded-xl border border-amber-200/80 shadow-xl z-50 overflow-hidden">
                          <div className="p-2 border-b border-gray-100 bg-[#FAF8F5]">
                            <div className="flex items-center gap-2 px-2.5 py-1.5 rounded-lg bg-white border border-gray-200 focus-within:border-[#C88D2B]">
                              <Search size={14} className="text-gray-400 shrink-0" />
                              <input
                                ref={countrySearchRef}
                                type="text"
                                value={countryQuery}
                                onChange={(e) => setCountryQuery(e.target.value)}
                                placeholder="Search country or +code..."
                                className="w-full text-xs sm:text-sm bg-transparent focus:outline-none text-[#0B132B]"
                              />
                            </div>
                          </div>
                          <ul
                            role="listbox"
                            aria-label="Country calling codes"
                            className="max-h-56 overflow-y-auto py-1 divide-y divide-gray-50"
                          >
                            {filteredCountries.length === 0 ? (
                              <li className="px-3 py-3 text-xs text-gray-500 text-center">
                                No matching country found
                              </li>
                            ) : (
                              filteredCountries.map((country) => {
                                const isSelected = country.iso === selectedCountry.iso
                                return (
                                  <li key={country.iso}>
                                    <button
                                      type="button"
                                      role="option"
                                      aria-selected={isSelected}
                                      onClick={() => {
                                        setCountryIso(country.iso)
                                        setCountryMenuOpen(false)
                                      }}
                                      className={`cursor-pointer w-full px-3 py-2 text-left text-xs sm:text-sm flex items-center justify-between gap-2 transition-colors ${
                                        isSelected
                                          ? 'bg-[#FAF3E8] text-[#0B132B] font-bold'
                                          : 'text-gray-700 hover:bg-[#FAF8F5]'
                                      }`}
                                    >
                                      <span className="truncate">
                                        <span className="inline-block w-6 text-[11px] font-bold text-[#C88D2B] uppercase">{country.iso}</span>
                                        {country.name}
                                      </span>
                                      <span className="font-semibold text-[#0B132B] shrink-0">{country.dialCode}</span>
                                    </button>
                                  </li>
                                )
                              })
                            )}
                          </ul>
                        </div>
                      )}
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs sm:text-sm font-bold text-gray-700 uppercase tracking-wider mb-1.5">
                      Your Message / Challenge *
                    </label>
                    <textarea
                      name="message"
                      required
                      rows={4}
                      value={formData.message}
                      onChange={(e) => setFormData({ ...formData, message: e.target.value })}
                      placeholder="Tell us about your challenge, idea, or ambitious project..."
                      className="w-full px-4 py-3 rounded-xl border border-gray-200 text-sm sm:text-base focus:outline-none focus:border-[#C88D2B] focus:ring-2 focus:ring-[#C88D2B]/20 transition-all bg-[#FAF8F5] resize-none"
                    />
                  </div>

                  {error && (
                    <div
                      role="alert"
                      className="flex items-start gap-2.5 p-3.5 rounded-xl bg-red-50 border border-red-200 text-red-700 text-sm"
                    >
                      <AlertCircle size={18} className="shrink-0 mt-0.5" />
                      <span>{error}</span>
                    </div>
                  )}

                  <div className="pt-2 flex flex-col sm:flex-row items-center gap-3">
                    <button
                      type="submit"
                      disabled={isSubmitting}
                      className="cursor-pointer disabled:opacity-60 disabled:cursor-not-allowed w-full sm:w-auto px-7 py-3.5 rounded-full text-sm sm:text-[15px] font-extrabold uppercase tracking-wider bg-[#1C1E3D] text-white hover:bg-[#C88D2B] hover:text-[#1C1E3D] transition-all duration-300 shadow-md flex items-center justify-center gap-2 group"
                    >
                      {isSubmitting ? (
                        <>
                          <Loader2 size={15} className="animate-spin" />
                          <span>SENDING...</span>
                        </>
                      ) : (
                        <>
                          <span>SEND INQUIRY</span>
                          <Send size={15} className="transition-transform group-hover:translate-x-1" />
                        </>
                      )}
                    </button>

                    <a
                      href="mailto:connect@madcons.com"
                      className="cursor-pointer text-sm font-bold text-[#C88D2B] hover:text-[#0B132B] transition-colors flex items-center gap-1.5 py-2 px-3"
                    >
                      <span>Or Email Us Directly</span>
                      <ArrowRight size={14} />
                    </a>
                  </div>
                </form>
              )}

            </div>
          </motion.div>

        </div>

      </div>
    </section>
  )
}

export default ContactBanner;
