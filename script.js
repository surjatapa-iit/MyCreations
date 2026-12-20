
var DAYS = ["Sunday","Monday","Tuesday","Wednesday","Thursday","Friday","Saturday"];
var MEALS = ["Breakfast","Lunch","Snacks","Dinner"];
var ADMIN_CODE = "snvh";            
var today = DAYS[new Date().getDay()];


var FOOD = {
  Breakfast:["🫓|Aloo Paratha|Veg","🍚|Poha|Veg","🥞|Masala Dosa|Veg","🍞|Bread Omelette|Non-Veg","🥣|Idli Sambar|Veg","🥘|Puri Bhaji|Veg","🥪|Veg Sandwich|Veg"],
  Lunch:["🍗|Chicken Biryani|Non-Veg*","🍛|Rajma Chawal|Veg","🐟|Fish Curry Rice|Non-Veg","🍛|Chole Bhature|Veg","🥚|Egg Curry Rice|Non-Veg","🍛|Kadhi Chawal|Veg","🧀|Paneer Butter Masala|Veg*"],
  Snacks:["🍟|French Fries|Veg","🥟|Samosa|Veg","🍝|Pasta|Veg","🍔|Veg Burger|Veg","🍜|Maggi|Veg","🧆|Pakora|Veg","🌯|Chicken Roll|Non-Veg"],
  Dinner:["🍗|Butter Chicken|Non-Veg*","🥘|Dal Tadka Roti|Veg","🍲|Veg Fried Rice|Veg","🍗|Chicken Curry|Non-Veg","🧀|Paneer Tikka|Veg*","🍲|Khichdi|Veg","🍜|Hakka Noodles|Veg"]
};
var DESSERT = ["🍥|Rasgulla|Dessert","","","🍮|Gulab Jamun|Dessert","","🍨|Mishti Doi|Dessert","🍦|Ice Cream|Dessert"];


function load(key, fallback){
  var text = localStorage.getItem(key);
  return text ? JSON.parse(text) : fallback;
}
function save(key, value){ localStorage.setItem(key, JSON.stringify(value)); }

function makeMenu(){
  var list = [], id = 1;
  DAYS.forEach(function(day, i){
    MEALS.forEach(function(meal){
      var items = [FOOD[meal][i]];
      if (meal == "Dinner" && DESSERT[i]) items.push(DESSERT[i]);
      items.forEach(function(s){
        var p = s.split("|");
        list.push({id:id++, day:day, meal:meal, img:p[0], name:p[1],
          type:p[2].replace("*",""), special:p[2].indexOf("*") > -1,
          desc:"Served at " + meal.toLowerCase() + " on " + day});
      });
    });
  });
  return list;
}

var menu = load("hb_menu", null);
if (!menu){ menu = makeMenu(); save("hb_menu", menu); }

var ratings = load("hb_ratings", null);   
if (!ratings){
  ratings = {};
  for (var i = 1; i <= 24; i++) ratings[i] = {a:(i*3)%5+1, b:(i*7)%4+2};  
  save("hb_ratings", ratings);
}
var poll = load("hb_poll", {question:"Which dish should be the Sunday special?",
  options:[{text:"Biryani",votes:0},{text:"Pizza",votes:0},{text:"Chowmein",votes:0}], voted:[]});
var feedback = load("hb_feedback", []);
var user = load("hb_user", null);

var page = "home";
var f = {day:today, meal:"All", type:"All", q:""};
var pick = 0;


function esc(s){
  return String(s).replace(/[&<>"']/g, function(c){
    return {"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c];
  });
}
function ratingCount(id){ return ratings[id] ? Object.keys(ratings[id]).length : 0; }
function avg(id){
  var r = ratings[id];
  if (!r) return 0;
  var total = 0, n = 0;
  for (var name in r){ total += r[name]; n++; }
  return n ? total / n : 0;
}
function ranked(){
  return menu.filter(function(d){ return avg(d.id) > 0; })
             .sort(function(a,b){ return avg(b.id) - avg(a.id) || ratingCount(b.id) - ratingCount(a.id); });
}
function totalVotes(){ return poll.options.reduce(function(s,o){ return s + o.votes; }, 0); }
function topOption(){
  var best = poll.options[0];
  poll.options.forEach(function(o){ if (o.votes > best.votes) best = o; });
  return best;
}
function picture(d){
  if (d.img.indexOf("http") == 0) return '<img src="' + esc(d.img) + '" alt="' + esc(d.name) + '">';
  return '<span class="emoji">' + esc(d.img) + '</span>';
}
function card(d, showSlot){
  var a = avg(d.id);
  return '<div class="card' + (d.special ? ' special' : '') + '">' + picture(d) +
    '<h4>' + esc(d.name) + (d.special ? ' ⭐' : '') + '</h4>' +
    '<span class="tag ' + d.type.replace("-","") + '">' + d.type + '</span>' +
    (showSlot ? '<span class="tag">' + d.day + ', ' + d.meal + '</span>' : '') +
    '<p>' + esc(d.desc) + '</p><b>' + (a ? '★ ' + a.toFixed(1) : 'Not rated yet') + '</b></div>';
}
function bars(options, total){
  return options.map(function(o){
    var pct = total ? Math.round(o.votes * 100 / total) : 0;
    return '<div class="line"><span style="width:110px">' + esc(o.text) + '</span><div class="bar"><div style="width:' + pct + '%"></div></div><span>' + o.votes + ' (' + pct + '%)</span></div>';
  }).join("");
}


function loginPage(){
  return '<div class="box login"><h1>🍽️ HallBite</h1><p>SNVH Hall mess companion</p>' +
    '<div class="row"><input id="l_name" placeholder="Your name"></div>' +
    '<div class="row"><select id="l_role"><option value="student">Student</option><option value="admin">Mess admin</option></select>' +
    '<input id="l_code" placeholder="Admin code (admins only)"></div>' +
    '<button class="btn go" onclick="login()">Enter HallBite</button></div>';
}
function login(){
  var name = document.getElementById("l_name").value.trim();
  var role = document.getElementById("l_role").value;
  if (!name) return alert("Please type your name.");
  if (role == "admin" && document.getElementById("l_code").value != ADMIN_CODE) return alert("Wrong admin code.");
  user = {name:name, role:role};
  save("hb_user", user);
  page = role == "admin" ? "dash" : "home";
  render();
}
function logout(){ user = null; localStorage.removeItem("hb_user"); render(); }
function go(p){ page = p; render(); window.scrollTo(0,0); }

var STUDENT_TABS = [["home","Home"],["menu","Mess Menu"],["meter","Food-O-Meter"],["community","Community & Feedback"]];
var ADMIN_TABS = [["dash","Dashboard"],["amenu","Manage Menu"],["afeed","Feedback"],["apoll","Polls"]];

function render(){
  var app = document.getElementById("app");
  if (!user){ app.innerHTML = loginPage(); return; }
  var tabs = user.role == "admin" ? ADMIN_TABS : STUDENT_TABS;
  var nav = tabs.map(function(t){
    return '<button class="' + (page == t[0] ? 'on' : '') + '" onclick="go(\'' + t[0] + '\')">' + t[1] + '</button>';
  }).join("");
  app.innerHTML = '<header><h1>HallBite</h1><nav>' + nav + '</nav><span>' + esc(user.name) +
    ' (' + user.role + ')</span><button class="btn red" onclick="logout()">Log out</button></header><main>' + PAGES[page]() + '</main>';
}


function homePage(){
  var special = menu.filter(function(d){ return d.day == today && d.special; })[0] ||
                menu.filter(function(d){ return d.day == today && d.meal == "Dinner"; })[0];
  var top = ranked().slice(0,3).map(function(d){ return card(d, true); }).join("");
  return '<div class="box"><h2>Welcome, ' + esc(user.name) + '! 👋</h2><p>Today is ' + today + '. Here is what is cooking in the mess.</p>' +
      '<button class="btn" onclick="go(\'menu\')">See full menu</button> <button class="btn" onclick="go(\'meter\')">Rate a dish</button></div>' +
    '<div class="box"><h3>Today\'s special</h3>' + (special ? '<div class="grid">' + card(special, true) + '</div>' : '<p class="empty">No special today.</p>') + '</div>' +
    '<div class="box"><h3>Top-rated dishes</h3><div class="grid">' + top + '</div></div>' +
    '<div class="box"><h3>Ongoing poll</h3><p><b>' + esc(poll.question) + '</b></p>' + bars(poll.options, totalVotes()) +
      '<button class="btn go" onclick="go(\'community\')">Vote now</button></div>';
}

function dayButtons(){
  return ["All"].concat(DAYS).map(function(d){
    return '<button class="btn day ' + (f.day == d ? 'on' : '') + '" onclick="setDay(\'' + d + '\')">' + (d == "All" ? "All days" : d.slice(0,3)) + '</button>';
  }).join("");
}
function menuResults(){
  var q = f.q.toLowerCase();
  var list = menu.filter(function(d){
    return (f.day == "All" || d.day == f.day) && (f.meal == "All" || d.meal == f.meal) &&
           (f.type == "All" || (f.type == "Special" ? d.special : d.type == f.type)) &&
           d.name.toLowerCase().indexOf(q) > -1;
  });
  if (!list.length) return '<p class="empty">😕 No dish found. Try another name or clear the filters.</p>';
  var html = "";
  MEALS.forEach(function(m){
    var part = list.filter(function(d){ return d.meal == m; });
    if (part.length) html += '<h3>' + m + '</h3><div class="grid">' + part.map(function(d){ return card(d, f.day == "All"); }).join("") + '</div>';
  });
  return html;
}
function refreshMenu(){
  document.getElementById("days").innerHTML = dayButtons();
  document.getElementById("results").innerHTML = menuResults();
}
function setDay(d){ f.day = d; refreshMenu(); }
function setFilter(key, value){
  f[key] = value;
  if (key == "q" && value) f.day = "All";
  refreshMenu();
}
function menuPage(){
  function opts(list, current){
    return ["All"].concat(list).map(function(x){ return '<option' + (x == current ? ' selected' : '') + '>' + x + '</option>'; }).join("");
  }
  return '<div class="box"><h2>Mess Menu</h2>' +
    '<div class="row"><input placeholder="Search a dish, e.g. Pasta" value="' + esc(f.q) + '" oninput="setFilter(\'q\', this.value)">' +
    '<select onchange="setFilter(\'meal\', this.value)">' + opts(MEALS, f.meal) + '</select>' +
    '<select onchange="setFilter(\'type\', this.value)">' + opts(["Veg","Non-Veg","Special","Dessert"], f.type) + '</select></div>' +
    '<div class="row" id="days">' + dayButtons() + '</div></div>' +
    '<div class="box" id="results">' + menuResults() + '</div>';
}

function starsHTML(){
  var s = "";
  for (var i = 1; i <= 5; i++) s += '<span class="star ' + (i <= pick ? 'lit' : '') + '" onclick="setStars(' + i + ')">★</span>';
  return s;
}
function setStars(n){ pick = n; document.getElementById("stars").innerHTML = starsHTML(); }
function submitRating(){
  var id = Number(document.getElementById("r_dish").value);
  if (!pick) return alert("Tap the stars first.");
  if (!ratings[id]) ratings[id] = {};
  ratings[id][user.name] = pick;
  save("hb_ratings", ratings);
  pick = 0;
  render();
}
function meterPage(){
  var list = ranked();
  var options = menu.map(function(d){ return '<option value="' + d.id + '">' + d.day.slice(0,3) + ' ' + d.meal + ': ' + esc(d.name) + '</option>'; }).join("");
  var rows = list.map(function(d, i){
    var a = avg(d.id), badge = "";
    if (i == 0) badge = "🏆 Best of the week";
    else if (a >= 4) badge = "🔥 Popular";
    else if (a < 3) badge = "👎 Least rated";
    return '<div class="line"><span style="width:170px">' + esc(d.name) + '</span><div class="bar"><div style="width:' + (a*20) + '%"></div></div><span>' + a.toFixed(1) + ' (' + ratingCount(d.id) + ')</span><b>' + badge + '</b></div>';
  }).join("");
  return '<div class="box"><h2>KGP Food-O-Meter</h2>' + (list.length ? '<p>Highest rated this week: <b>' + esc(list[0].name) + ' (' + avg(list[0].id).toFixed(1) + '★)</b></p>' : '') +
    '<div class="row"><select id="r_dish">' + options + '</select><span id="stars">' + starsHTML() + '</span>' +
    '<button class="btn go" onclick="submitRating()">Submit rating</button></div></div>' +
    '<div class="box"><h3>Leaderboard</h3>' + (rows || '<p class="empty">No ratings yet. Be the first!</p>') + '</div>';
}

function vote(i){
  if (poll.voted.indexOf(user.name) > -1) return alert("You have already voted.");
  poll.options[i].votes++;
  poll.voted.push(user.name);
  save("hb_poll", poll);
  render();
}
function sendFeedback(){
  var text = document.getElementById("fb_text").value.trim();
  if (!text) return alert("Please write something first.");
  feedback.unshift({id:Date.now(), category:document.getElementById("fb_cat").value, text:text,
    by:document.getElementById("fb_anon").checked ? "Anonymous" : user.name, status:"Pending"});
  save("hb_feedback", feedback);
  render();
}
function communityPage(){
  var voted = poll.voted.indexOf(user.name) > -1;
  var buttons = voted ? '<p>✅ Thanks for voting! Most popular so far: <b>' + esc(topOption().text) + '</b></p>' :
    poll.options.map(function(o, i){ return '<button class="btn" onclick="vote(' + i + ')">Vote ' + esc(o.text) + '</button> '; }).join("");
  var board = feedback.map(function(x){
    return '<div class="card"><span class="status ' + x.status + '">' + x.status + '</span> <b>' + x.category + '</b> <small>by ' + esc(x.by) + '</small><p>' + esc(x.text) + '</p></div>';
  }).join("");
  return '<div class="box"><h2>The Great Mess Poll</h2><p><b>' + esc(poll.question) + '</b></p>' + bars(poll.options, totalVotes()) + buttons + '</div>' +
    '<div class="box"><h2>Feedback Corner</h2><div class="row"><select id="fb_cat"><option>Food quality</option><option>Variety</option><option>Hygiene</option><option>Service</option><option>Other</option></select>' +
    '<label><input type="checkbox" id="fb_anon" checked> Send anonymously</label></div>' +
    '<textarea id="fb_text" rows="3" placeholder="Tell us what can be better..."></textarea><br><br>' +
    '<button class="btn go" onclick="sendFeedback()">Send feedback</button></div>' +
    '<div class="box"><h3>Feedback board</h3><div class="grid">' + (board || '<p class="empty">No feedback yet.</p>') + '</div></div>';
}


function dashPage(){
  var all = ranked(), pending = 0, resolved = 0, sum = 0;
  feedback.forEach(function(x){ if (x.status == "Pending") pending++; if (x.status == "Resolved") resolved++; });
  all.forEach(function(d){ sum += avg(d.id); });
  function stat(n, label){ return '<div class="card"><div class="stat">' + n + '</div>' + label + '</div>'; }
  return '<div class="box"><h2>Dashboard</h2><div class="grid">' +
    stat(menu.length, "dishes listed") + stat(all.length ? (sum / all.length).toFixed(1) + " ★" : "-", "average rating") +
    stat(feedback.length, "feedback received") + stat(pending, "pending") + stat(resolved, "resolved") +
    stat(totalVotes(), "poll votes") + stat(all.length ? esc(all[0].name) : "-", "most popular dish") + '</div></div>' +
    '<div class="box"><h3>Current poll: ' + esc(poll.question) + '</h3>' + bars(poll.options, totalVotes()) + '</div>';
}

function addDish(){
  var name = document.getElementById("a_name").value.trim();
  if (!name) return alert("Dish name is required.");
  var id = menu.reduce(function(m, d){ return Math.max(m, d.id); }, 0) + 1;
  menu.push({id:id, day:document.getElementById("a_day").value, meal:document.getElementById("a_meal").value, name:name,
    type:document.getElementById("a_type").value, img:document.getElementById("a_img").value.trim() || "🍽️",
    desc:document.getElementById("a_desc").value.trim() || "Fresh from the mess kitchen",
    special:document.getElementById("a_special").checked});
  save("hb_menu", menu);
  render();
}
function findDish(id){ return menu.filter(function(d){ return d.id == id; })[0]; }
function editDish(id){
  var d = findDish(id);
  var name = prompt("Dish name:", d.name);
  if (name === null) return;
  var desc = prompt("Description:", d.desc);
  d.name = name || d.name;
  d.desc = desc === null ? d.desc : desc;
  save("hb_menu", menu);
  render();
}
function toggleSpecial(id){ var d = findDish(id); d.special = !d.special; save("hb_menu", menu); render(); }
function deleteDish(id){
  if (!confirm("Delete this dish?")) return;
  menu = menu.filter(function(d){ return d.id != id; });
  delete ratings[id];
  save("hb_menu", menu); save("hb_ratings", ratings);
  render();
}
function setAdminDay(d){ f.day = d; render(); }
function amenuPage(){
  function opts(list){ return list.map(function(x){ return '<option>' + x + '</option>'; }).join(""); }
  var rows = menu.filter(function(d){ return f.day == "All" || d.day == f.day; }).map(function(d){
    return '<tr><td>' + esc(d.img.indexOf("http") == 0 ? "🖼️" : d.img) + ' ' + esc(d.name) + (d.special ? ' ⭐' : '') + '</td><td>' + d.day.slice(0,3) + ', ' + d.meal + '</td><td>' + d.type + '</td><td>' +
      '<button class="btn" onclick="editDish(' + d.id + ')">Edit</button> <button class="btn" onclick="toggleSpecial(' + d.id + ')">Special</button> <button class="btn red" onclick="deleteDish(' + d.id + ')">Delete</button></td></tr>';
  }).join("");
  var dayOpts = ["All"].concat(DAYS).map(function(x){ return '<option' + (x == f.day ? ' selected' : '') + '>' + x + '</option>'; }).join("");
  return '<div class="box"><h2>Add a dish</h2><div class="row"><select id="a_day">' + opts(DAYS) + '</select><select id="a_meal">' + opts(MEALS) + '</select>' +
    '<select id="a_type">' + opts(["Veg","Non-Veg","Dessert"]) + '</select><input id="a_name" placeholder="Dish name"><input id="a_img" placeholder="Emoji or image URL">' +
    '<input id="a_desc" placeholder="Description"><label><input type="checkbox" id="a_special"> Special</label></div>' +
    '<button class="btn go" onclick="addDish()">Add dish</button></div>' +
    '<div class="box"><h3>Menu for <select onchange="setAdminDay(this.value)">' + dayOpts + '</select></h3><div style="overflow-x:auto"><table>' + rows + '</table></div></div>';
}

function setStatus(id, status){
  feedback.forEach(function(x){ if (x.id == id) x.status = status; });
  save("hb_feedback", feedback);
  render();
}
function afeedPage(){
  var cats = {};
  feedback.forEach(function(x){ cats[x.category] = (cats[x.category] || 0) + 1; });
  var trend = Object.keys(cats).map(function(c){
    return '<div class="line"><span style="width:110px">' + c + '</span><div class="bar"><div style="width:' + (cats[c] * 100 / feedback.length) + '%"></div></div><span>' + cats[c] + '</span></div>';
  }).join("");
  var rows = feedback.map(function(x){
    var sel = ["Pending","Reviewed","Resolved"].map(function(s){ return '<option' + (s == x.status ? ' selected' : '') + '>' + s + '</option>'; }).join("");
    return '<tr><td>' + x.category + '</td><td>' + esc(x.text) + '</td><td>' + esc(x.by) + '</td><td><select onchange="setStatus(' + x.id + ', this.value)">' + sel + '</select></td></tr>';
  }).join("");
  return '<div class="box"><h2>Feedback trends</h2>' + (trend || '<p class="empty">No feedback yet.</p>') + '</div>' +
    '<div class="box"><h3>All feedback</h3><div style="overflow-x:auto"><table><tr><th>Category</th><th>Message</th><th>From</th><th>Status</th></tr>' + rows + '</table></div></div>';
}

function newPoll(){
  var q = document.getElementById("p_q").value.trim();
  var opts = document.getElementById("p_opts").value.split(",").map(function(s){ return s.trim(); }).filter(Boolean);
  if (!q || opts.length < 2) return alert("Add a question and at least 2 options (separated by commas).");
  poll = {question:q, options:opts.map(function(t){ return {text:t, votes:0}; }), voted:[]};
  save("hb_poll", poll);
  render();
}
function addOption(){
  var t = document.getElementById("p_add").value.trim();
  if (!t) return;
  poll.options.push({text:t, votes:0});
  save("hb_poll", poll);
  render();
}
function removeOption(i){
  if (poll.options.length <= 2) return alert("A poll needs at least 2 options.");
  poll.options.splice(i, 1);
  save("hb_poll", poll);
  render();
}
function apollPage(){
  var edit = poll.options.map(function(o, i){
    return '<button class="btn red" onclick="removeOption(' + i + ')">Remove ' + esc(o.text) + '</button> ';
  }).join("");
  return '<div class="box"><h2>' + esc(poll.question) + '</h2>' + bars(poll.options, totalVotes()) +
    '<p>Total votes: <b>' + totalVotes() + '</b>. Most preferred: <b>' + esc(topOption().text) + '</b></p>' +
    '<div class="row">' + edit + '</div><div class="row"><input id="p_add" placeholder="New option"><button class="btn" onclick="addOption()">Add option</button></div></div>' +
    '<div class="box"><h3>Create a new poll</h3><div class="row"><input id="p_q" placeholder="Question" style="width:100%"></div>' +
    '<div class="row"><input id="p_opts" placeholder="Options separated by commas" style="width:100%"></div>' +
    '<button class="btn go" onclick="newPoll()">Start poll</button></div>';
}


var PAGES = {home:homePage, menu:menuPage, meter:meterPage, community:communityPage,
             dash:dashPage, amenu:amenuPage, afeed:afeedPage, apoll:apollPage};
render();

