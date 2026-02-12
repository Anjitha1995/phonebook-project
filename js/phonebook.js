let contactList = JSON.parse(localStorage.getItem("ContactList")) || []
let editingId = null

/* ================= COUNTRY CODE ================= */

async function loadCountryCodes() {

  try {
    showLoader()
    const response = await fetch("../data/countryCode.json")
    const countries = await response.json()

    const dropdown = document.getElementById("countryCodeSelect")
    dropdown.innerHTML = ""

    countries.forEach(country => {

      const option = document.createElement("option")
      option.value = country.code
      option.textContent = `${country.code} (${country.name})`

      dropdown.appendChild(option)

    })

  } catch (error) {
    console.error("Error loading country codes:", error)
  } finally {
    hideLoader()
  }

}
/* ================= SORT CONTACTS ================= */

function sortContacts(list) {
  return list.sort((a, b) =>
    `${a.firstName} ${a.lastName}`.toLowerCase()
      .localeCompare(`${b.firstName} ${b.lastName}`.toLowerCase())
  )
}

/* ================= DISPLAY CONTACT ================= */

function createContactCard(contact) {

  return `
    <div class="col-12 col-sm-6 col-lg-4">
      <div class="card contact-card p-3">

        <div class="d-flex align-items-center mb-3">
          <div class="avatar me-3">
            ${contact.firstName.charAt(0).toUpperCase()}
          </div>

          <div>
            <h6 class="mb-0">${contact.firstName} ${contact.lastName}</h6>
            <small class="text-muted">${contact.countryCode || ""} ${contact.phone}</small>
          </div>
        </div>

        <div class="contact-actions d-flex justify-content-between">
          <button class="btn btn-sm btn-outline-primary"
            onclick="editContact(${contact.id})">Edit</button>

          <button class="btn btn-sm btn-outline-danger"
            onclick="deleteContact(${contact.id})">Delete</button>
        </div>

      </div>
    </div>
  `
}

function displayContacts(list) {

  let container = document.getElementById("contact-list-display")
  if (list.length != 0) {
    let sortedList = sortContacts([...list])
    container.innerHTML = sortedList
      .map(createContactCard)
      .join("")
  } else {
    container.innerHTML = `<p class="text-center">No Contacts to Show</p>`
  }


}

/* ================= FETCH CONTACTS ================= */

async function getContactList() {

  if (contactList.length > 0) {
    displayContacts(contactList)
    return
  }

  try {
    showLoader()
    const response = await fetch("https://dummyjson.com/users?limit=30&select=firstName,lastName,phone,id")
    const data = await response.json()

    contactList = formatContactObject(data.users)


    saveLocal()
    displayContacts(contactList)

  } catch (error) {
    console.error(error)
  } finally {
    hideLoader()
  }

}

function formatContactObject(contacts) {
  return contacts.map(contact => {
    if (contact.countryCode) return contact
    let code = ""
    let number = contact.phone

    if (contact.phone.includes(" ")) {
      let parts = contact.phone.split(" ")
      code = parts[0]
      number = parts.slice(1).join(" ").replace(/\D/g, "")
    }

    return {
      ...contact,
      countryCode: code,
      phone: number
    }
  })
}

/* ================= LOCAL STORAGE ================= */

function saveLocal() {
  localStorage.setItem("ContactList", JSON.stringify(contactList))
}

/* ================= ADD / EDIT CONTACT ================= */

document.getElementById("addContactForm")
  .addEventListener("submit", function (e) {

    e.preventDefault()

    let firstName = document.getElementById("firstName").value.trim()
    let lastName = document.getElementById("lastName").value.trim()
    let phone = document.getElementById("phone").value.trim()
    let countryCode = document.getElementById("countryCodeSelect").value
    if (editingId) {

      let contact = contactList.find(c => c.id === editingId)

      contact.firstName = firstName
      contact.lastName = lastName
      contact.countryCode = countryCode
      contact.phone = phone

      editingId = null

    } else {
      let exists = contactList.some(c =>
        c.firstName === firstName &&
        c.lastName === lastName &&
        c.phone === phone && c.countryCode === countryCode
      )

      if (exists) {
        alert("Contact already exists")
        return
      }

      contactList.push({
        id: Date.now(),
        firstName: firstName,
        lastName: lastName,
        countryCode: countryCode,
        phone: phone
      })
    }
    saveLocal()
    resetValues()

  bootstrap.Modal.getInstance(
        document.getElementById("addContactModal")
      ).hide()
  })

/* ================= EDIT ================= */

function editContact(id) {

  let contact = contactList.find(c => c.id === id)

  editingId = id
  document.getElementById("addContactModalLabel").innerHTML = `<i class="bi bi-pencil-fill me-2"></i>Edit Contact`
  document.getElementById("firstName").value = contact.firstName
  document.getElementById("lastName").value = contact.lastName
  document.getElementById("phone").value = contact.phone
  document.getElementById("countryCodeSelect").value = contact.countryCode

  new bootstrap.Modal(document.getElementById("addContactModal")).show()

}

/* ================= DELETE ================= */

function deleteContact(id) {

  if (!confirm("Delete Contact?")) return

  contactList = contactList.filter(c => c.id !== id)

  saveLocal()
  resetValues()

}

/* ================= SEARCH ================= */

let searchInput = document.getElementById("search-input")
let searchIcon = document.getElementById("search-icon")

searchInput.addEventListener("input", () => {

  let value = searchInput.value.toLowerCase().trim()

  if (value) {
    searchIcon.classList.replace("bi-search", "bi-x")
  } else {
    searchIcon.classList.replace("bi-x", "bi-search")
    displayContacts(contactList)
    return
  }

  let filtered = contactList.filter(c =>
    `${c.firstName} ${c.lastName} ${c.countryCode}${c.phone}`.toLowerCase().includes(value)
  )

  displayContacts(filtered)

})

searchIcon.addEventListener("click", resetValues)
/* ================= CLEAR VALUES ================= */
function resetValues() {
  searchInput.value = ""
  searchIcon.classList.replace("bi-x", "bi-search")
  displayContacts(contactList)
  editingId = null
}

document.getElementById("add-contact-button").addEventListener("click", clearModalValues)

function clearModalValues() {
  editingId = null
  document.getElementById("firstName").value = ""
  document.getElementById("lastName").value = ""
  document.getElementById("phone").value = ""
  document.getElementById("countryCodeSelect").selectedIndex = 0
  document.getElementById("addContactModalLabel").innerHTML = `<i class="bi bi-person-plus-fill me-2"></i>Add New Contact`
}

function showLoader() {
  document.getElementById("app-loader").classList.remove("d-none")
}

function hideLoader() {
  document.getElementById("app-loader").classList.add("d-none")
}


/* ================= INIT ================= */

getContactList()
loadCountryCodes()
