const COURSES = {
  data: { name: "Data Analysis", amount: 220000 },
  web: { name: "Web Development", amount: 250000 },
  excel: { name: "Excel", amount: 50000 },
  cyber: { name: "Cyber Security", amount: 880000 },
  affiliate: { name: "Affiliate Marketing", amount: 60000 },
  software: { name: "Software Development", amount: 550000 }
};

const ICT_WHATSAPP_NUMBER = "2348146180433";

const defaultTestimonies = [
  { name: "Verified Student", course: "Web Development", rating: 5, text: "I learned HTML, CSS and JavaScript with practical projects.", status: "Approved" },
  { name: "Verified Student", course: "Data Analysis", rating: 5, text: "The training helped me understand Excel and data reports better.", status: "Approved" },
  { name: "Verified Student", course: "Excel", rating: 5, text: "I can now use formulas, PivotTables and charts confidently at work.", status: "Approved" },
  { name: "Verified Student", course: "Cyber Security", rating: 5, text: "The lessons were practical and easy to follow from the beginning.", status: "Approved" },
  { name: "Verified Student", course: "Affiliate Marketing", rating: 5, text: "I learned how to promote products and track my sales properly.", status: "Approved" },
  { name: "Verified Student", course: "Software Development", rating: 5, text: "We built real projects, not only theory. That helped me a lot.", status: "Approved" }
];

let testimonyIndex = 0;
let testimonyTimer = null;

document.getElementById("menuBtn").addEventListener("click", function () {
  document.getElementById("navLinks").classList.toggle("open");
});

document.querySelectorAll(".nav-links a").forEach(function (link) {
  link.addEventListener("click", function () {
    document.getElementById("navLinks").classList.remove("open");
  });
});

document.getElementById("togglePassword").addEventListener("click", function () {
  const passwordInput = document.getElementById("regPassword");
  const isHidden = passwordInput.type === "password";
  passwordInput.type = isHidden ? "text" : "password";
  this.textContent = isHidden ? "🙈" : "👁";
  this.setAttribute("aria-label", isHidden ? "Hide password" : "Show password");
});

function showMessage(element, text, isError) {
  element.textContent = text;
  element.style.color = isError ? "#c0392b" : "#07875f";
}

function getUsers() {
  return JSON.parse(localStorage.getItem("ctl_users") || "[]");
}

function saveUsers(users) {
  localStorage.setItem("ctl_users", JSON.stringify(users));
}

function getCurrentUser() {
  const email = localStorage.getItem("ctl_current_email");
  return getUsers().find(function (user) {
    return user.email === email;
  }) || null;
}

function updateCurrentUser(changes) {
  const current = getCurrentUser();
  if (!current) return null;

  const users = getUsers().map(function (user) {
    if (user.email === current.email) {
      return Object.assign({}, user, changes);
    }
    return user;
  });

  saveUsers(users);
  return getCurrentUser();
}

function money(amount) {
  return "₦" + amount.toLocaleString("en-NG");
}

function validEmail(email) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

function uniqueReference() {
  const now = new Date();
  const datePart =
    now.getFullYear().toString() +
    String(now.getMonth() + 1).padStart(2, "0") +
    String(now.getDate()).padStart(2, "0") +
    String(now.getHours()).padStart(2, "0") +
    String(now.getMinutes()).padStart(2, "0") +
    String(now.getSeconds()).padStart(2, "0");
  const randomPart = Math.floor(1000 + Math.random() * 9000);
  return "CTL-" + datePart + "-" + randomPart;
}

function canShareTestimony(user) {
  return Boolean(
    user &&
    (
      user.paymentStatus === "Paid" ||
      user.testimonyUnlocked === true ||
      user.proofSubmittedAt
    )
  );
}

function updateTestimonyAccess(user) {
  const lock = document.getElementById("testimonyLock");
  const form = document.getElementById("testimonyForm");
  const title = document.getElementById("testimonyLockTitle");
  const text = document.getElementById("testimonyLockText");
  const registerBtn = document.getElementById("lockRegisterBtn");
  const loginBtn = document.getElementById("lockLoginBtn");
  const paymentBtn = document.getElementById("lockPaymentBtn");

  registerBtn.classList.add("hidden");
  loginBtn.classList.add("hidden");
  paymentBtn.classList.add("hidden");

  if (canShareTestimony(user)) {
    lock.classList.add("hidden");
    form.classList.remove("hidden");
    return;
  }

  lock.classList.remove("hidden");
  form.classList.add("hidden");

  if (!user) {
    title.textContent = "Share testimony is for verified students";
    text.textContent = "Register for a course, complete payment and send proof on WhatsApp before you can share testimony.";
    registerBtn.classList.remove("hidden");
    loginBtn.classList.remove("hidden");
    return;
  }

  title.textContent = "Send proof on WhatsApp to share testimony";
  text.textContent = "You have registered, but payment proof is not submitted yet. Pay by bank transfer above and click “Send Proof Image on WhatsApp”.";
  paymentBtn.textContent = "Go to Payment";
  paymentBtn.classList.remove("hidden");
}

async function copyText(text) {
  if (!text) return false;

  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch (error) {
    const textarea = document.createElement("textarea");
    textarea.value = text;
    document.body.appendChild(textarea);
    textarea.select();
    document.execCommand("copy");
    textarea.remove();
    return true;
  }
}

function showStudentArea(user) {
  const course = COURSES[user.course];
  const reference = user.paymentReference || uniqueReference();

  document.getElementById("paymentSection").classList.remove("hidden");
  document.getElementById("userBox").classList.remove("hidden");

  document.getElementById("welcomeText").textContent =
    "Welcome, " + user.name + ". You registered for " + course.name + ".";

  document.getElementById("paymentStatusText").textContent =
    "Payment status: " + user.paymentStatus;

  document.getElementById("transferCourse").textContent = course.name;
  document.getElementById("transferAmount").textContent = money(course.amount);
  document.getElementById("transferReference").textContent = reference;

  updateTestimonyAccess(user);
}

function hideStudentArea() {
  document.getElementById("paymentSection").classList.add("hidden");
  document.getElementById("userBox").classList.add("hidden");
  updateTestimonyAccess(null);
}

document.querySelectorAll(".register-btn").forEach(function (button) {
  button.addEventListener("click", function () {
    document.getElementById("regCourse").value = button.dataset.course;
    document.getElementById("register").scrollIntoView({ behavior: "smooth" });
  });
});

document.getElementById("registerForm").addEventListener("submit", function (event) {
  event.preventDefault();

  const name = document.getElementById("regName").value.trim();
  const email = document.getElementById("regEmail").value.trim().toLowerCase();
  const phone = document.getElementById("regPhone").value.trim();
  const password = document.getElementById("regPassword").value;
  const confirmPassword = document.getElementById("regConfirmPassword").value;
  const course = document.getElementById("regCourse").value;
  const learningMode =
    document.querySelector('input[name="learningMode"]:checked').value;
  const preferredStart = document.getElementById("preferredStart").value;
  const messageText = document.getElementById("regMessageInput").value.trim();
  const message = document.getElementById("registerMessage");

  if (name.length < 3) {
    showMessage(message, "Enter your full name.", true);
    return;
  }

  if (!validEmail(email)) {
    showMessage(message, "Enter a correct email address.", true);
    return;
  }

  if (phone.length < 7) {
    showMessage(message, "Enter your correct phone number.", true);
    return;
  }

  if (password.length < 6) {
    showMessage(message, "Password must be at least 6 characters.", true);
    return;
  }

  if (password !== confirmPassword) {
    showMessage(message, "Password and confirm password do not match.", true);
    return;
  }

  if (!course) {
    showMessage(message, "Please choose a course.", true);
    return;
  }

  const users = getUsers();

  if (users.some(function (user) { return user.email === email; })) {
    showMessage(message, "This email is already registered. Please login.", true);
    return;
  }

  const user = {
    name: name,
    email: email,
    phone: phone,
    password: password,
    course: course,
    learningMode: learningMode,
    preferredStart: preferredStart,
    message: messageText,
    paymentStatus: "Not paid",
    testimonyUnlocked: false
  };

  users.push(user);
  saveUsers(users);
  localStorage.setItem("ctl_current_email", email);

  showMessage(message, "Registration successful. Pay by bank transfer below and send proof image on WhatsApp.");
  showStudentArea(user);
  document.getElementById("paymentSection").scrollIntoView({ behavior: "smooth" });
});

document.getElementById("loginForm").addEventListener("submit", function (event) {
  event.preventDefault();

  const email = document.getElementById("loginEmail").value.trim().toLowerCase();
  const password = document.getElementById("loginPassword").value;
  const message = document.getElementById("loginMessage");

  const user = getUsers().find(function (item) {
    return item.email === email && item.password === password;
  });

  if (!user) {
    showMessage(message, "Wrong email or wrong password. Check and try again.", true);
    return;
  }

  localStorage.setItem("ctl_current_email", email);
  showMessage(message, "Login successful.");
  showStudentArea(user);
  document.getElementById("paymentSection").scrollIntoView({ behavior: "smooth" });
});

document.getElementById("logoutBtn").addEventListener("click", function () {
  localStorage.removeItem("ctl_current_email");
  hideStudentArea();
  showMessage(document.getElementById("loginMessage"), "You have logged out.");
});

document.getElementById("copyAccountBtn").addEventListener("click", async function () {
  const user = getCurrentUser();
  if (!user) return;

  const reference =
    document.getElementById("transferReference").textContent;

  const text = [
    "Account Number: 2048824327",
    "Account Name: Chideratechlab Hub",
    "Bank Name: First Bank",
    "Course: " + COURSES[user.course].name,
    "Amount: " + money(COURSES[user.course].amount),
    "Narration / Remark: " + reference
  ].join("\n");

  const copied = await copyText(text);

  showMessage(
    document.getElementById("transferMessage"),
    copied
      ? "Account details copied. Paste it in your bank app."
      : "Copy failed. Copy the account details manually.",
    !copied
  );
});

document.getElementById("transferProofFile").addEventListener("change", function (event) {
  const file = event.target.files[0];
  const preview = document.getElementById("transferProofPreview");

  if (file && file.type.startsWith("image/")) {
    preview.src = URL.createObjectURL(file);
    preview.classList.remove("hidden");
  } else {
    preview.classList.add("hidden");
  }
});

async function convertImageToPngBlob(file) {
  const bitmap = await createImageBitmap(file);
  const canvas = document.createElement("canvas");
  canvas.width = bitmap.width;
  canvas.height = bitmap.height;

  const context = canvas.getContext("2d");
  context.drawImage(bitmap, 0, 0);

  return new Promise(function (resolve, reject) {
    canvas.toBlob(function (blob) {
      if (blob) {
        resolve(blob);
      } else {
        reject(new Error("Image copy failed."));
      }
    }, "image/png");
  });
}

async function copyProofImageToClipboard(file) {
  if (!navigator.clipboard || !window.ClipboardItem) {
    return false;
  }

  try {
    await navigator.clipboard.write([
      new ClipboardItem({
        "image/png": convertImageToPngBlob(file)
      })
    ]);
    return true;
  } catch (error) {
    try {
      if (file.type === "image/png") {
        await navigator.clipboard.write([
          new ClipboardItem({
            "image/png": file
          })
        ]);
        return true;
      }
    } catch (secondError) {
      return false;
    }

    return false;
  }
}

function buildWhatsAppProofMessage(user, reference, amountText, file) {
  return [
    "Hello ChideraTechLab, I have made payment for my course.",
    "",
    "*PAYMENT PROOF*",
    "Name: " + user.name,
    "Email: " + user.email,
    "Phone Number: " + (user.phone || ""),
    "Course: " + COURSES[user.course].name,
    "Course Fee: " + money(COURSES[user.course].amount),
    "Learning Mode: " + (user.learningMode || ""),
    "Preferred Start: " + (user.preferredStart || ""),
    "Payment Method: Bank Transfer",
    "Amount Paid: " + amountText,
    "Payment Reference: " + reference,
    "Proof File: " + (file ? file.name : ""),
    "",
    "Please confirm my payment. My payment proof image is attached.",
    "Thank you."
  ].join("\n");
}

function getProofReference(user) {
  return (
    document.getElementById("transferReference").textContent.trim() ||
    user.paymentReference ||
    uniqueReference()
  );
}

function createProofFile(file, user, reference) {
  const nameParts = file.name.split(".");
  let extension = nameParts.length > 1 ? nameParts.pop().toLowerCase() : "";

  if (!extension || extension.length > 5) {
    extension = file.type === "application/pdf"
      ? "pdf"
      : (file.type.split("/")[1] || "jpg");
  }

  const safeName = user.name
    .replace(/[^a-z0-9]+/gi, "-")
    .replace(/^-+|-+$/g, "");

  const fileName =
    "ChideraTechLab-Payment-Proof-" +
    safeName + "-" + reference + "." + extension;

  return new File([file], fileName, {
    type: file.type || "application/octet-stream"
  });
}

function saveProofSubmission(amountText, reference, file) {
  const updatedUser = updateCurrentUser({
    paymentMethod: "Bank Transfer",
    paymentStatus: "Proof submitted on WhatsApp pending confirmation",
    paymentReference: reference,
    paymentAmount: amountText,
    proofFileName: file.name,
    testimonyUnlocked: true,
    proofSubmittedAt: new Date().toISOString()
  });

  showStudentArea(updatedUser);
  return updatedUser;
}

async function sendProofOnWhatsApp(file, message) {
  const user = getCurrentUser();

  if (!user) {
    showMessage(message, "Please register or login first.", true);
    return;
  }

  if (!file) {
    showMessage(message, "Select your payment proof image or PDF first.", true);
    return;
  }

  if (file.size > 10 * 1024 * 1024) {
    showMessage(message, "Proof file is too large. Select a file smaller than 10MB.", true);
    return;
  }

  const amountText = money(COURSES[user.course].amount);
  const reference = getProofReference(user);
  const shareFile = createProofFile(file, user, reference);

  const whatsappMessage = buildWhatsAppProofMessage(
    user,
    reference,
    amountText,
    shareFile
  );

  const canShareFile =
    navigator.share &&
    navigator.canShare &&
    navigator.canShare({ files: [shareFile] });

  if (canShareFile) {
    try {
      await navigator.share({
        title: "ChideraTechLab Payment Proof",
        text: whatsappMessage,
        files: [shareFile]
      });

      saveProofSubmission(amountText, reference, shareFile);

      showMessage(
        message,
        "Proof image shared successfully. Make sure you selected WhatsApp and ChideraTechLab ICT (+234 814 618 0433). You can now share testimony below."
      );

      return;
    } catch (error) {
      if (error && error.name === "AbortError") {
        showMessage(
          message,
          "Sharing was cancelled. Tap Send Proof Image on WhatsApp again, choose WhatsApp, then choose ChideraTechLab ICT (+234 814 618 0433).",
          true
        );
        return;
      }
    }
  }

  const whatsappWindow = window.open("", "_blank");

  saveProofSubmission(amountText, reference, shareFile);

  let copied = false;

  if (file.type.startsWith("image/")) {
    copied = await copyProofImageToClipboard(file);
  }

  const whatsappUrl =
    "https://wa.me/" + ICT_WHATSAPP_NUMBER +
    "?text=" + encodeURIComponent(whatsappMessage);

  if (whatsappWindow) {
    whatsappWindow.location.href = whatsappUrl;
  } else {
    window.location.href = whatsappUrl;
  }

  if (copied) {
    showMessage(
      message,
      "【entity-WhatsApp¦canonical_name=WhatsApp】 opened with ICT number +234 814 618 0433. Your proof image was copied. Press Ctrl + V inside 【entity-WhatsApp¦canonical_name=WhatsApp】 to paste the image, then press Send. You can now share testimony below."
    );
  } else if (file.type.startsWith("image/")) {
    showMessage(
      message,
      "WhatsApp opened with ICT number +234 814 618 0433. Attach your proof image inside WhatsApp, then press Send. You can now share testimony below."
    );
  } else {
    showMessage(
      message,
      "WhatsApp opened with ICT number +234 814 618 0433. Attach your proof PDF inside WhatsApp, then press Send. You can now share testimony below."
    );
  }
}

document.getElementById("transferWhatsAppBtn").addEventListener("click", async function () {
  const file = document.getElementById("transferProofFile").files[0];
  const message = document.getElementById("transferMessage");
  await sendProofOnWhatsApp(file, message);
});

function getTestimonies() {
  const saved = JSON.parse(
    localStorage.getItem("ctl_testimonies") || "null"
  );
  return saved || defaultTestimonies;
}

function getVisibleTestimonyCount() {
  if (window.innerWidth <= 640) return 1;
  if (window.innerWidth <= 980) return 2;
  return 3;
}

function getMaxTestimonyIndex() {
  const track = document.getElementById("testimonyList");
  const total = track.children.length;
  const visible = getVisibleTestimonyCount();
  return Math.max(0, total - visible);
}

function updateTestimonySlider() {
  const track = document.getElementById("testimonyList");
  const dotsBox = document.getElementById("testimonyDots");
  const prevBtn = document.getElementById("testimonyPrevBtn");
  const nextBtn = document.getElementById("testimonyNextBtn");
  const maxIndex = getMaxTestimonyIndex();

  if (testimonyIndex > maxIndex) {
    testimonyIndex = maxIndex;
  }

  if (testimonyIndex < 0) {
    testimonyIndex = 0;
  }

  const firstCard = track.children[0];
  const cardWidth = firstCard ? firstCard.offsetWidth : 0;
  const gap = 20;

  track.style.transform =
    "translateX(-" + testimonyIndex * (cardWidth + gap) + "px)";

  const showControls = maxIndex > 0;
  prevBtn.classList.toggle("hidden", !showControls);
  nextBtn.classList.toggle("hidden", !showControls);

  dotsBox.innerHTML = "";

  if (!showControls) return;

  for (let i = 0; i <= maxIndex; i++) {
    const dot = document.createElement("button");
    dot.type = "button";
    dot.className = "testimony-dot" + (i === testimonyIndex ? " active" : "");
    dot.setAttribute("aria-label", "Go to testimony slide " + (i + 1));

    dot.addEventListener("click", function () {
      testimonyIndex = i;
      updateTestimonySlider();
      restartTestimonyAutoSlide();
    });

    dotsBox.appendChild(dot);
  }
}

function nextTestimony() {
  const maxIndex = getMaxTestimonyIndex();
  testimonyIndex = testimonyIndex >= maxIndex ? 0 : testimonyIndex + 1;
  updateTestimonySlider();
}

function prevTestimony() {
  const maxIndex = getMaxTestimonyIndex();
  testimonyIndex = testimonyIndex <= 0 ? maxIndex : testimonyIndex - 1;
  updateTestimonySlider();
}

function stopTestimonyAutoSlide() {
  if (testimonyTimer) {
    clearInterval(testimonyTimer);
    testimonyTimer = null;
  }
}

function startTestimonyAutoSlide() {
  stopTestimonyAutoSlide();

  if (getMaxTestimonyIndex() <= 0) return;

  testimonyTimer = setInterval(nextTestimony, 4000);
}

function restartTestimonyAutoSlide() {
  startTestimonyAutoSlide();
}

function renderTestimonies() {
  const list = document.getElementById("testimonyList");
  list.innerHTML = "";

  const approved = getTestimonies().filter(function (item) {
    return item.status === "Approved";
  });

  if (approved.length === 0) {
    list.innerHTML =
      "<article class='card testimony'><span class='verified-badge'>✓ Verified Student</span>" +
      "<h3>No testimonies yet</h3>" +
      "<p class='testimony-text'>Verified student testimonies will show here.</p></article>";
    testimonyIndex = 0;
    updateTestimonySlider();
    stopTestimonyAutoSlide();
    return;
  }

  approved.forEach(function (item) {
    const card = document.createElement("article");
    card.className = "card testimony";
    card.innerHTML =
      "<span class='verified-badge'>✓ Verified Student</span>" +
      "<div class='stars'></div><h3></h3>" +
      "<p class='note'></p><p class='testimony-text'></p>";

    card.querySelector(".stars").textContent =
      "★".repeat(item.rating || 5);
    card.querySelector("h3").textContent = item.name;
    card.querySelector(".note").textContent = item.course;
    card.querySelector(".testimony-text").textContent = item.text;

    list.appendChild(card);
  });

  testimonyIndex = 0;
  updateTestimonySlider();
  startTestimonyAutoSlide();
}

document.getElementById("testimonyNextBtn").addEventListener("click", function () {
  nextTestimony();
  restartTestimonyAutoSlide();
});

document.getElementById("testimonyPrevBtn").addEventListener("click", function () {
  prevTestimony();
  restartTestimonyAutoSlide();
});

const testimonySlider = document.getElementById("testimonySlider");

testimonySlider.addEventListener("mouseenter", stopTestimonyAutoSlide);
testimonySlider.addEventListener("mouseleave", startTestimonyAutoSlide);
testimonySlider.addEventListener("touchstart", stopTestimonyAutoSlide, { passive: true });
testimonySlider.addEventListener("touchend", function () {
  setTimeout(startTestimonyAutoSlide, 2500);
}, { passive: true });

window.addEventListener("resize", updateTestimonySlider);

document.getElementById("testimonyForm").addEventListener("submit", function (event) {
  event.preventDefault();

  const user = getCurrentUser();

  if (!canShareTestimony(user)) {
    updateTestimonyAccess(user);
    return;
  }

  const text = document.getElementById("testimonyText").value.trim();
  const rating = Number(document.getElementById("testimonyRating").value);

  if (!text) return;

  const testimonies = getTestimonies();

  testimonies.unshift({
    name: user.name,
    course: COURSES[user.course].name,
    rating: rating,
    text: text,
    status: "Approved"
  });

  localStorage.setItem("ctl_testimonies", JSON.stringify(testimonies));

  document.getElementById("testimonyText").value = "";
  showMessage(
    document.getElementById("testimonyMessage"),
    "Thank you. Your testimony is now showing in the sliding testimonies above."
  );

  renderTestimonies();
  document.getElementById("testimonies").scrollIntoView({ behavior: "smooth" });
});

renderTestimonies();

const currentUser = getCurrentUser();

if (currentUser) {
  showStudentArea(currentUser);
} else {
  hideStudentArea();
}