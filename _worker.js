// Rocky Mountain Baskets and Gifts: the owner back door and show and hide rules.
// Runs on Cloudflare Pages as _worker.js. Needs two settings in the Cloudflare project:
//   SETTINGS        a Workers KV namespace binding (stores what is hidden)
//   OWNER_PASSWORD  a secret the owner types into Cloudflare herself
// Without them the website still works and shows every basket.

const CATALOG = {"siteUrl": "https://rockymountainbaskets.pages.dev", "brand": "Rocky Mountain Baskets and Gifts", "today": "2026-12-04", "pages": [{"path": "/holidays/new-years-day/", "name": "New Year's Day", "section": "Holidays", "cover": 76, "baskets": [76]}, {"path": "/holidays/martin-luther-king-jr-day/", "name": "Martin Luther King Jr. Day", "section": "Holidays", "cover": 225, "baskets": [225]}, {"path": "/holidays/valentines-day/", "name": "Valentine's Day", "section": "Holidays", "cover": 3, "baskets": [3, 12, 17, 25, 26, 27, 28, 42, 59, 62, 80, 87, 108, 148, 149, 167, 168, 169, 178, 180, 181, 182, 183, 184, 185, 186, 187, 188, 189, 190, 191, 192, 193, 194, 195, 196, 205]}, {"path": "/holidays/presidents-day/", "name": "Presidents' Day", "section": "Holidays", "cover": 226, "baskets": [226]}, {"path": "/holidays/st-patricks-day/", "name": "St. Patrick's Day", "section": "Holidays", "cover": 227, "baskets": [227]}, {"path": "/holidays/easter/", "name": "Easter", "section": "Holidays", "cover": 29, "baskets": [29, 30, 31, 79, 80, 81, 82, 97]}, {"path": "/holidays/administrative-professionals-day/", "name": "Administrative Professionals Day", "section": "Holidays", "cover": 8, "baskets": [8, 10, 32, 33, 55, 86, 92, 95, 97, 109, 130, 141, 148, 164, 172, 173, 180, 199]}, {"path": "/holidays/mothers-day/", "name": "Mother's Day", "section": "Holidays", "cover": 12, "baskets": [8, 12, 17, 42, 55, 80, 83, 86, 87, 88, 97, 107, 108, 109, 130, 134, 135, 141, 142, 143, 144, 145, 146, 147, 148, 149, 150, 154, 155, 163, 173, 174, 178, 180, 181, 182, 183, 184, 185, 186, 187, 188, 189, 190, 191, 192, 193, 194, 195, 196, 205, 220]}, {"path": "/holidays/memorial-day/", "name": "Memorial Day", "section": "Holidays", "cover": 4, "baskets": [4, 10, 121, 127, 137, 230]}, {"path": "/holidays/juneteenth/", "name": "Juneteenth", "section": "Holidays", "cover": 228, "baskets": [228]}, {"path": "/holidays/fathers-day/", "name": "Father's Day", "section": "Holidays", "cover": 34, "baskets": [34, 36, 42, 56, 63, 71, 89, 96, 105, 116, 155, 162, 175, 176, 177, 197, 214, 222]}, {"path": "/holidays/independence-day/", "name": "Independence Day", "section": "Holidays", "cover": 121, "baskets": [4, 121, 127, 137, 230]}, {"path": "/holidays/labor-day/", "name": "Labor Day", "section": "Holidays", "cover": 10, "baskets": [4, 10, 121, 127, 137]}, {"path": "/holidays/columbus-day/", "name": "Columbus Day", "section": "Holidays", "cover": 229, "baskets": [229]}, {"path": "/holidays/halloween/", "name": "Halloween", "section": "Holidays", "cover": 53, "baskets": [53, 54, 218]}, {"path": "/holidays/veterans-day/", "name": "Veterans Day", "section": "Holidays", "cover": 230, "baskets": [230]}, {"path": "/holidays/thanksgiving/", "name": "Thanksgiving", "section": "Holidays", "cover": 44, "baskets": [44, 54, 76, 120]}, {"path": "/holidays/christmas/", "name": "Christmas", "section": "Holidays", "cover": 14, "baskets": [14, 15, 16, 18, 19, 20, 24, 41, 44, 45, 47, 49, 50, 56, 57, 62, 66, 70, 73, 74, 76, 77, 78, 91, 98, 102, 103, 104, 105, 106, 119, 120, 122, 123, 124, 126, 128, 132, 134, 135, 136, 138, 150, 151, 152, 153, 161, 163, 165, 166, 170, 171, 201, 202, 204, 221, 232]}, {"path": "/holidays/rosh-hashanah/", "name": "Rosh Hashanah", "section": "Jewish holidays", "cover": 1, "baskets": [1, 4, 6, 7, 8, 10, 11, 12, 13, 15, 18, 21, 22, 23, 32, 33, 37, 38, 39, 42, 43, 49, 50, 51, 52, 60, 62, 63, 64, 65, 67, 68, 69, 72, 75, 76, 88, 90, 91, 92, 93, 94, 95, 96, 99, 101, 102, 105, 110, 111, 113, 114, 118, 119, 121, 123, 125, 127, 129, 131, 135, 138, 142, 145, 147, 150, 156, 158, 159, 177, 199, 200, 206, 213, 215, 223, 224, 231]}, {"path": "/holidays/yom-kippur-break-the-fast/", "name": "Yom Kippur Break the Fast", "section": "Jewish holidays", "cover": 9, "baskets": [9, 48, 69, 72, 94, 112, 216, 223]}, {"path": "/holidays/sukkot/", "name": "Sukkot", "section": "Jewish holidays", "cover": 7, "baskets": [1, 4, 7, 8, 10, 13, 33, 38, 39, 49, 63, 64, 72, 92, 95, 101, 113, 114, 118, 119, 121, 125, 129, 131, 138, 141, 158, 159, 206, 223, 224, 231]}, {"path": "/holidays/hanukkah/", "name": "Hanukkah", "section": "Jewish holidays", "cover": 6, "baskets": [1, 4, 6, 7, 8, 10, 11, 12, 13, 15, 18, 21, 22, 23, 32, 33, 37, 38, 39, 42, 43, 49, 50, 51, 52, 60, 62, 63, 64, 65, 67, 68, 69, 72, 75, 76, 88, 90, 91, 92, 93, 94, 95, 96, 99, 101, 102, 105, 110, 111, 113, 114, 118, 119, 121, 123, 125, 127, 129, 131, 135, 138, 142, 145, 147, 150, 156, 158, 159, 177, 199, 200, 206, 213, 215, 223, 224, 231]}, {"path": "/holidays/tu-bishvat/", "name": "Tu BiShvat", "section": "Jewish holidays", "cover": 13, "baskets": [1, 4, 7, 8, 10, 13, 33, 38, 39, 49, 63, 64, 72, 92, 95, 101, 113, 114, 118, 119, 121, 125, 129, 131, 138, 141, 158, 159, 206, 223, 224, 231]}, {"path": "/holidays/purim/", "name": "Purim", "section": "Jewish holidays", "cover": 11, "baskets": [1, 4, 6, 7, 8, 10, 11, 12, 13, 15, 18, 21, 22, 23, 32, 33, 37, 38, 39, 42, 43, 49, 50, 51, 52, 60, 62, 63, 64, 65, 67, 68, 69, 72, 75, 76, 88, 90, 91, 92, 93, 94, 95, 96, 99, 101, 102, 105, 110, 111, 113, 114, 118, 119, 121, 123, 125, 127, 129, 131, 135, 138, 142, 145, 147, 150, 156, 158, 159, 177, 199, 200, 206, 213, 215, 223, 224, 231]}, {"path": "/holidays/shavuot/", "name": "Shavuot", "section": "Jewish holidays", "cover": 21, "baskets": [1, 4, 11, 21, 36, 37, 38, 39, 49, 92, 105, 117, 119, 121, 156, 170, 214]}, {"path": "/occasions/spring/", "name": "Spring", "section": "Seasons", "cover": 30, "baskets": [8, 29, 30, 31, 55, 79, 80, 81, 82, 86, 89, 97, 107, 108, 109, 130, 134, 135, 142, 143, 144, 145, 146, 150, 154, 155, 173, 174, 220, 227]}, {"path": "/occasions/summer/", "name": "Summer", "section": "Seasons", "cover": 55, "baskets": [4, 8, 34, 55, 86, 89, 107, 108, 121, 127, 137, 143, 144, 145, 146, 154, 155, 173, 228]}, {"path": "/occasions/fall/", "name": "Fall", "section": "Seasons", "cover": 54, "baskets": [53, 54, 218, 229, 230]}, {"path": "/occasions/winter/", "name": "Winter", "section": "Seasons", "cover": 5, "baskets": [5, 14, 15, 16, 18, 19, 20, 24, 26, 44, 45, 47, 50, 53, 57, 59, 65, 66, 67, 68, 69, 72, 73, 74, 75, 77, 78, 88, 89, 102, 103, 104, 112, 113, 114, 120, 121, 123, 124, 127, 128, 132, 139, 152, 153, 157, 161, 165, 166, 168, 171, 200, 201, 202, 203, 204, 221, 225, 226]}, {"path": "/occasions/birthday/", "name": "Birthday", "section": "Occasions", "cover": 15, "baskets": [6, 12, 15, 17, 22, 27, 42, 60, 62, 80, 83, 84, 87, 93, 95, 97, 108, 113, 123, 129, 140, 142, 147, 149, 169, 173, 176, 178, 179, 180, 181, 182, 183, 184, 185, 186, 187, 188, 189, 190, 191, 192, 193, 194, 195, 196, 205, 215, 224]}, {"path": "/occasions/just-because/", "name": "Just Because", "section": "Occasions", "cover": 2, "baskets": [1, 2, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 15, 17, 18, 21, 22, 23, 32, 33, 34, 35, 36, 37, 38, 39, 40, 41, 42, 43, 46, 48, 49, 50, 51, 52, 55, 56, 58, 60, 61, 62, 63, 64, 65, 67, 68, 69, 70, 71, 72, 75, 76, 77, 80, 83, 84, 85, 86, 87, 88, 89, 90, 91, 92, 93, 94, 95, 96, 98, 99, 100, 101, 102, 105, 106, 107, 108, 109, 110, 111, 112, 113, 114, 115, 116, 117, 118, 119, 121, 122, 123, 125, 126, 127, 129, 130, 131, 132, 133, 134, 135, 136, 137, 138, 139, 140, 141, 142, 143, 144, 145, 146, 147, 148, 149, 150, 151, 154, 155, 156, 157, 158, 159, 160, 162, 163, 164, 170, 172, 173, 174, 175, 176, 177, 178, 179, 180, 181, 182, 183, 184, 185, 186, 187, 188, 189, 190, 191, 192, 193, 194, 195, 196, 197, 198, 199, 200, 203, 205, 206, 207, 208, 209, 210, 211, 212, 213, 214, 215, 216, 217, 219, 220, 222, 223, 224, 231, 232]}, {"path": "/occasions/wedding/", "name": "Wedding", "section": "Occasions", "cover": 22, "baskets": [3, 22, 66, 141, 142, 163]}, {"path": "/occasions/good-morning/", "name": "Good Morning", "section": "Occasions", "cover": 43, "baskets": [7, 9, 43, 48, 59, 69, 72, 94, 111, 112, 129, 157]}, {"path": "/occasions/picnic-and-dinner/", "name": "Picnic and Dinner", "section": "Occasions", "cover": 46, "baskets": [4, 46, 51, 52, 64, 65, 67, 68, 71, 75, 90, 99, 100, 110, 114, 116, 117, 121, 125, 127, 129, 137, 139, 156]}, {"path": "/occasions/spa-baskets/", "name": "Spa Baskets", "section": "Occasions", "cover": 149, "baskets": [149, 180, 189, 190, 191]}, {"path": "/occasions/fun-stuff/", "name": "Fun Stuff", "section": "Occasions", "cover": 18, "baskets": [18, 24, 35, 36, 60, 67, 68, 115, 140, 147, 163]}, {"path": "/occasions/corporate-gifting/", "name": "Corporate Gifting", "section": "Occasions", "cover": 37, "baskets": [6, 11, 13, 15, 21, 22, 37, 38, 39, 42, 44, 49, 56, 61, 92, 106, 131, 158, 159, 162, 164, 165, 171, 231]}, {"path": "/occasions/executive-gifts/", "name": "Executive Gifts", "section": "Gifts outside the basket", "cover": 173, "baskets": [173]}, {"path": "/occasions/uncommon-gifts/", "name": "Uncommon Gifts", "section": "Gifts outside the basket", "cover": 175, "baskets": [175, 176]}, {"path": "/occasions/home-fragrances/", "name": "Home Fragrances", "section": "Gifts outside the basket", "cover": 177, "baskets": [177]}, {"path": "/occasions/body-fragrances/", "name": "Body Fragrances", "section": "Gifts outside the basket", "cover": 178, "baskets": [178]}], "baskets": [{"n": 1, "title": "Welcome to ...", "url": "/gift-baskets/001-welcome-to/", "photo": "001-welcome-to.jpg", "pages": ["/holidays/rosh-hashanah/", "/holidays/sukkot/", "/holidays/hanukkah/", "/holidays/tu-bishvat/", "/holidays/purim/", "/holidays/shavuot/", "/occasions/just-because/"]}, {"n": 2, "title": "Howdy There, Partner", "url": "/gift-baskets/002-howdy-there-partner/", "photo": "002-howdy-there-partner.jpg", "pages": ["/occasions/just-because/"]}, {"n": 3, "title": "Just a Little Romance", "url": "/gift-baskets/003-just-a-little-romance/", "photo": "003-just-a-little-romance.jpg", "pages": ["/holidays/valentines-day/", "/occasions/wedding/"]}, {"n": 4, "title": "Picnic on the Beach", "url": "/gift-baskets/004-picnic-on-the-beach/", "photo": "004-picnic-on-the-beach.jpg", "pages": ["/occasions/summer/", "/holidays/memorial-day/", "/holidays/independence-day/", "/holidays/labor-day/", "/holidays/rosh-hashanah/", "/holidays/sukkot/", "/holidays/hanukkah/", "/holidays/tu-bishvat/", "/holidays/purim/", "/holidays/shavuot/", "/occasions/just-because/", "/occasions/picnic-and-dinner/"]}, {"n": 5, "title": "Start the Day", "url": "/gift-baskets/005-start-the-day/", "photo": "005-start-the-day.jpg", "pages": ["/occasions/winter/", "/occasions/just-because/"]}, {"n": 6, "title": "Chocolate, Chocolate, Chocolate", "url": "/gift-baskets/006-chocolate-chocolate-chocolate/", "photo": "006-chocolate-chocolate-chocolate.jpg", "pages": ["/holidays/rosh-hashanah/", "/holidays/hanukkah/", "/holidays/purim/", "/occasions/birthday/", "/occasions/just-because/", "/occasions/corporate-gifting/"]}, {"n": 7, "title": "Java", "url": "/gift-baskets/007-java/", "photo": "007-java.jpg", "pages": ["/holidays/rosh-hashanah/", "/holidays/sukkot/", "/holidays/hanukkah/", "/holidays/tu-bishvat/", "/holidays/purim/", "/occasions/just-because/", "/occasions/good-morning/"]}, {"n": 8, "title": "How Does Your Garden Grow", "url": "/gift-baskets/008-how-does-your-garden-grow/", "photo": "008-how-does-your-garden-grow.jpg", "pages": ["/occasions/spring/", "/occasions/summer/", "/holidays/administrative-professionals-day/", "/holidays/mothers-day/", "/holidays/rosh-hashanah/", "/holidays/sukkot/", "/holidays/hanukkah/", "/holidays/tu-bishvat/", "/holidays/purim/", "/occasions/just-because/"]}, {"n": 9, "title": "Bagel Mania", "url": "/gift-baskets/009-bagel-mania/", "photo": "009-bagel-mania.jpg", "pages": ["/holidays/yom-kippur-break-the-fast/", "/occasions/just-because/", "/occasions/good-morning/"]}, {"n": 10, "title": "Comfort Basket", "url": "/gift-baskets/010-comfort-basket/", "photo": "010-comfort-basket.jpg", "pages": ["/holidays/administrative-professionals-day/", "/holidays/memorial-day/", "/holidays/labor-day/", "/holidays/rosh-hashanah/", "/holidays/sukkot/", "/holidays/hanukkah/", "/holidays/tu-bishvat/", "/holidays/purim/", "/occasions/just-because/"]}, {"n": 11, "title": "Office Bushel", "url": "/gift-baskets/011-office-bushel/", "photo": "011-office-bushel.jpg", "pages": ["/holidays/rosh-hashanah/", "/holidays/hanukkah/", "/holidays/purim/", "/holidays/shavuot/", "/occasions/just-because/", "/occasions/corporate-gifting/"]}, {"n": 12, "title": "Pure Indulgence", "url": "/gift-baskets/012-pure-indulgence/", "photo": "012-pure-indulgence.jpg", "pages": ["/holidays/valentines-day/", "/holidays/mothers-day/", "/holidays/rosh-hashanah/", "/holidays/hanukkah/", "/holidays/purim/", "/occasions/birthday/", "/occasions/just-because/"]}, {"n": 13, "title": "Utah All Season", "url": "/gift-baskets/013-utah-all-season/", "photo": "013-utah-all-season.jpg", "pages": ["/holidays/rosh-hashanah/", "/holidays/sukkot/", "/holidays/hanukkah/", "/holidays/tu-bishvat/", "/holidays/purim/", "/occasions/just-because/", "/occasions/corporate-gifting/"]}, {"n": 14, "title": "Merry Chris-Moose", "url": "/gift-baskets/014-merry-chris-moose/", "photo": "014-merry-chris-moose.jpg", "pages": ["/occasions/winter/", "/holidays/christmas/"]}, {"n": 15, "title": "Chocolate Chocolate Chocolate", "url": "/gift-baskets/015-chocolate-chocolate-chocolate/", "photo": "015-chocolate-chocolate-chocolate.jpg", "pages": ["/occasions/winter/", "/holidays/christmas/", "/holidays/rosh-hashanah/", "/holidays/hanukkah/", "/holidays/purim/", "/occasions/birthday/", "/occasions/just-because/", "/occasions/corporate-gifting/"]}, {"n": 16, "title": "Holiday Basket", "url": "/gift-baskets/016-holiday-basket/", "photo": "016-holiday-basket-photo-018.jpg", "pages": ["/occasions/winter/", "/holidays/christmas/"]}, {"n": 17, "title": "Spa Splurge", "url": "/gift-baskets/017-spa-splurge/", "photo": "017-spa-splurge.jpg", "pages": ["/holidays/valentines-day/", "/holidays/mothers-day/", "/occasions/birthday/", "/occasions/just-because/"]}, {"n": 18, "title": "Grandma Bait in the Winter", "url": "/gift-baskets/018-grandma-bait-in-the-winter/", "photo": "018-grandma-bait-in-the-winter.jpg", "pages": ["/occasions/winter/", "/holidays/christmas/", "/holidays/rosh-hashanah/", "/holidays/hanukkah/", "/holidays/purim/", "/occasions/just-because/", "/occasions/fun-stuff/"]}, {"n": 19, "title": "Christmas Morning", "url": "/gift-baskets/019-christmas-morning/", "photo": "019-christmas-morning.jpg", "pages": ["/occasions/winter/", "/holidays/christmas/"]}, {"n": 20, "title": "Christmas Office Baskets", "url": "/gift-baskets/020-christmas-office-baskets/", "photo": "020-christmas-office-baskets.jpg", "pages": ["/occasions/winter/", "/holidays/christmas/"]}, {"n": 21, "title": "Hotel Guest Basket", "url": "/gift-baskets/021-hotel-guest-basket/", "photo": "021-hotel-guest-basket.jpg", "pages": ["/holidays/rosh-hashanah/", "/holidays/hanukkah/", "/holidays/purim/", "/holidays/shavuot/", "/occasions/just-because/", "/occasions/corporate-gifting/"]}, {"n": 22, "title": "Decorative Glass Bowl", "url": "/gift-baskets/022-decorative-glass-bowl/", "photo": "022-decorative-glass-bowl.jpg", "pages": ["/holidays/rosh-hashanah/", "/holidays/hanukkah/", "/holidays/purim/", "/occasions/birthday/", "/occasions/just-because/", "/occasions/corporate-gifting/", "/occasions/wedding/"]}, {"n": 23, "title": "The Moose is Loose", "url": "/gift-baskets/023-the-moose-is-loose/", "photo": "023-the-moose-is-loose.jpg", "pages": ["/holidays/rosh-hashanah/", "/holidays/hanukkah/", "/holidays/purim/", "/occasions/just-because/"]}, {"n": 24, "title": "All Shiny and Bright", "url": "/gift-baskets/024-all-shiny-and-bright/", "photo": "024-all-shiny-and-bright.jpg", "pages": ["/occasions/winter/", "/holidays/christmas/", "/occasions/fun-stuff/"]}, {"n": 25, "title": "Hugs and Kisses", "url": "/gift-baskets/025-hugs-and-kisses/", "photo": "025-hugs-and-kisses.jpg", "pages": ["/holidays/valentines-day/"]}, {"n": 26, "title": "Love You Beary Much", "url": "/gift-baskets/026-love-you-beary-much/", "photo": "026-love-you-beary-much.jpg", "pages": ["/occasions/winter/", "/holidays/valentines-day/"]}, {"n": 27, "title": "Chocolate Valentine", "url": "/gift-baskets/027-chocolate-valentine/", "photo": "027-chocolate-valentine.jpg", "pages": ["/holidays/valentines-day/", "/occasions/birthday/"]}, {"n": 28, "title": "A Bushel of Love", "url": "/gift-baskets/028-a-bushel-of-love/", "photo": "028-a-bushel-of-love.jpg", "pages": ["/holidays/valentines-day/"]}, {"n": 29, "title": "Duck in an Easter Box", "url": "/gift-baskets/029-duck-in-an-easter-box/", "photo": "029-duck-in-an-easter-box.jpg", "pages": ["/occasions/spring/", "/holidays/easter/"]}, {"n": 30, "title": "Easter Baskets...", "url": "/gift-baskets/030-easter-baskets/", "photo": "030-easter-baskets.jpg", "pages": ["/occasions/spring/", "/holidays/easter/"]}, {"n": 31, "title": "Basket of Easter Goodies", "url": "/gift-baskets/031-basket-of-easter-goodies/", "photo": "031-basket-of-easter-goodies.jpg", "pages": ["/occasions/spring/", "/holidays/easter/"]}, {"n": 32, "title": "A Little Admin Appreciation", "url": "/gift-baskets/032-a-little-admin-appreciation/", "photo": "032-a-little-admin-appreciation.jpg", "pages": ["/holidays/administrative-professionals-day/", "/holidays/rosh-hashanah/", "/holidays/hanukkah/", "/holidays/purim/", "/occasions/just-because/"]}, {"n": 33, "title": "Spring Admin Appreciation", "url": "/gift-baskets/033-spring-admin-appreciation/", "photo": "033-spring-admin-appreciation.jpg", "pages": ["/holidays/administrative-professionals-day/", "/holidays/rosh-hashanah/", "/holidays/sukkot/", "/holidays/hanukkah/", "/holidays/tu-bishvat/", "/holidays/purim/", "/occasions/just-because/"]}, {"n": 34, "title": "Cool Golfer or is it Golf Cooler?", "url": "/gift-baskets/034-cool-golfer-or-is-it-golf-cooler/", "photo": "034-cool-golfer-or-is-it-golf-cooler.jpg", "pages": ["/occasions/summer/", "/holidays/fathers-day/", "/occasions/just-because/"]}, {"n": 35, "title": "Another Moose is Loose", "url": "/gift-baskets/035-another-moose-is-loose/", "photo": "035-another-moose-is-loose.jpg", "pages": ["/occasions/just-because/", "/occasions/fun-stuff/"]}, {"n": 36, "title": "Danger Men Cooking", "url": "/gift-baskets/036-danger-men-cooking/", "photo": "036-danger-men-cooking.jpg", "pages": ["/holidays/fathers-day/", "/holidays/shavuot/", "/occasions/just-because/", "/occasions/fun-stuff/"]}, {"n": 37, "title": "Copper Bottom", "url": "/gift-baskets/037-copper-bottom/", "photo": "037-copper-bottom.jpg", "pages": ["/holidays/rosh-hashanah/", "/holidays/hanukkah/", "/holidays/purim/", "/holidays/shavuot/", "/occasions/just-because/", "/occasions/corporate-gifting/"]}, {"n": 38, "title": "Custom Corporate Basket Sample", "url": "/gift-baskets/038-custom-corporate-basket-sample/", "photo": "038-custom-corporate-basket-sample.jpg", "pages": ["/holidays/rosh-hashanah/", "/holidays/sukkot/", "/holidays/hanukkah/", "/holidays/tu-bishvat/", "/holidays/purim/", "/holidays/shavuot/", "/occasions/just-because/", "/occasions/corporate-gifting/"]}, {"n": 39, "title": "Hotel Basket for Very Important Guests & Families", "url": "/gift-baskets/039-hotel-basket-for-very-important-guests-and-families/", "photo": "039-hotel-basket-for-vips-and-families.jpg", "pages": ["/holidays/rosh-hashanah/", "/holidays/sukkot/", "/holidays/hanukkah/", "/holidays/tu-bishvat/", "/holidays/purim/", "/holidays/shavuot/", "/occasions/just-because/", "/occasions/corporate-gifting/"]}, {"n": 40, "title": "Diaper Cakes for Baby Boy or Baby Girl", "url": "/gift-baskets/040-diaper-cakes-for-baby-boy-or-baby-girl/", "photo": "040-diaper-cakes-for-baby-boy-or-baby-girl.jpg", "pages": ["/occasions/just-because/"]}, {"n": 41, "title": "Howdy Partner", "url": "/gift-baskets/041-howdy-partner/", "photo": "041-howdy-partner.jpg", "pages": ["/holidays/christmas/", "/occasions/just-because/"]}, {"n": 42, "title": "Chocolate, Chocolate, Chocolate!", "url": "/gift-baskets/042-chocolate-chocolate-chocolate/", "photo": "042-chocolate-chocolate-chocolate.jpg", "pages": ["/holidays/valentines-day/", "/holidays/mothers-day/", "/holidays/fathers-day/", "/holidays/rosh-hashanah/", "/holidays/hanukkah/", "/holidays/purim/", "/occasions/birthday/", "/occasions/just-because/", "/occasions/corporate-gifting/"]}, {"n": 43, "title": "Giant Java", "url": "/gift-baskets/043-giant-java/", "photo": "043-giant-java.jpg", "pages": ["/holidays/rosh-hashanah/", "/holidays/hanukkah/", "/holidays/purim/", "/occasions/just-because/", "/occasions/good-morning/"]}, {"n": 44, "title": "Holiday Office Basket", "url": "/gift-baskets/044-holiday-office-basket/", "photo": "044-holiday-office-basket.jpg", "pages": ["/occasions/winter/", "/holidays/thanksgiving/", "/holidays/christmas/", "/occasions/corporate-gifting/"]}, {"n": 45, "title": "Let it Snow!", "url": "/gift-baskets/045-let-it-snow/", "photo": "045-let-it-snow.jpg", "pages": ["/occasions/winter/", "/holidays/christmas/"]}, {"n": 46, "title": "Salad Sensation", "url": "/gift-baskets/046-salad-sensation/", "photo": "046-salad-sensation.jpg", "pages": ["/occasions/just-because/", "/occasions/picnic-and-dinner/"]}, {"n": 47, "title": "Christmas Morning", "url": "/gift-baskets/047-christmas-morning/", "photo": "047-christmas-morning.jpg", "pages": ["/occasions/winter/", "/holidays/christmas/"]}, {"n": 48, "title": "Breakfast Box", "url": "/gift-baskets/048-breakfast-box/", "photo": "048-breakfast-box.jpg", "pages": ["/holidays/yom-kippur-break-the-fast/", "/occasions/just-because/", "/occasions/good-morning/"]}, {"n": 49, "title": "Moose Madness", "url": "/gift-baskets/049-moose-madness/", "photo": "049-moose-madness.jpg", "pages": ["/holidays/christmas/", "/holidays/rosh-hashanah/", "/holidays/sukkot/", "/holidays/hanukkah/", "/holidays/tu-bishvat/", "/holidays/purim/", "/holidays/shavuot/", "/occasions/just-because/", "/occasions/corporate-gifting/"]}, {"n": 50, "title": "In the Bag", "url": "/gift-baskets/050-in-the-bag/", "photo": "050-in-the-bag.jpg", "pages": ["/occasions/winter/", "/holidays/christmas/", "/holidays/rosh-hashanah/", "/holidays/hanukkah/", "/holidays/purim/", "/occasions/just-because/"]}, {"n": 51, "title": "Roll Top with Rice Bowls", "url": "/gift-baskets/051-roll-top-with-rice-bowls/", "photo": "051-roll-top-with-rice-bowls.jpg", "pages": ["/holidays/rosh-hashanah/", "/holidays/hanukkah/", "/holidays/purim/", "/occasions/just-because/", "/occasions/picnic-and-dinner/"]}, {"n": 52, "title": "Dinner for Two", "url": "/gift-baskets/052-dinner-for-two/", "photo": "052-dinner-for-two.jpg", "pages": ["/holidays/rosh-hashanah/", "/holidays/hanukkah/", "/holidays/purim/", "/occasions/just-because/", "/occasions/picnic-and-dinner/"]}, {"n": 53, "title": "Witch's Wort Halloween Gift Basket", "url": "/gift-baskets/053-witchs-wort-halloween-gift-basket/", "photo": "053-witchs-wort-halloween-gift-basket.jpg", "pages": ["/occasions/fall/", "/occasions/winter/", "/holidays/halloween/"]}, {"n": 54, "title": "Halloween or Fall Friendship Gift Basket", "url": "/gift-baskets/054-halloween-or-fall-friendship-gift-basket/", "photo": "054-halloween-or-fall-friendship-gift-basket.jpg", "pages": ["/occasions/fall/", "/holidays/halloween/", "/holidays/thanksgiving/"]}, {"n": 55, "title": "Garden Tool Box", "url": "/gift-baskets/055-garden-tool-box/", "photo": "055-garden-tool-box.jpg", "pages": ["/occasions/spring/", "/occasions/summer/", "/holidays/administrative-professionals-day/", "/holidays/mothers-day/", "/occasions/just-because/"]}, {"n": 56, "title": "Moose Madness", "url": "/gift-baskets/056-moose-madness/", "photo": "056-moose-madness.jpg", "pages": ["/holidays/fathers-day/", "/holidays/christmas/", "/occasions/just-because/", "/occasions/corporate-gifting/"]}, {"n": 57, "title": "Snowman in a Box", "url": "/gift-baskets/057-snowman-in-a-box/", "photo": "057-snowman-in-a-box-old.jpg", "pages": ["/occasions/winter/", "/holidays/christmas/"]}, {"n": 58, "title": "Yippie Ki Yea", "url": "/gift-baskets/058-yippie-ki-yea/", "photo": "058-yippie-ki-yea.jpg", "pages": ["/occasions/just-because/"]}, {"n": 59, "title": "Heart-T Breakfast", "url": "/gift-baskets/059-heart-t-breakfast/", "photo": "059-heart-t-breakfast.jpg", "pages": ["/occasions/winter/", "/holidays/valentines-day/", "/occasions/good-morning/"]}, {"n": 60, "title": "Let's Play Around", "url": "/gift-baskets/060-lets-play-around/", "photo": "060-lets-play-around.jpg", "pages": ["/holidays/rosh-hashanah/", "/holidays/hanukkah/", "/holidays/purim/", "/occasions/birthday/", "/occasions/just-because/", "/occasions/fun-stuff/"]}, {"n": 61, "title": "Local's  Favorite", "url": "/gift-baskets/061-locals-favorite/", "photo": "061-locals-favorite.jpg", "pages": ["/occasions/just-because/", "/occasions/corporate-gifting/"]}, {"n": 62, "title": "Say it with Chocolate", "url": "/gift-baskets/062-say-it-with-chocolate/", "photo": "062-say-it-with-chocolate.jpg", "pages": ["/holidays/valentines-day/", "/holidays/christmas/", "/holidays/rosh-hashanah/", "/holidays/hanukkah/", "/holidays/purim/", "/occasions/birthday/", "/occasions/just-because/"]}, {"n": 63, "title": "Moosing You", "url": "/gift-baskets/063-moosing-you/", "photo": "063-moosing-you.jpg", "pages": ["/holidays/fathers-day/", "/holidays/rosh-hashanah/", "/holidays/sukkot/", "/holidays/hanukkah/", "/holidays/tu-bishvat/", "/holidays/purim/", "/occasions/just-because/"]}, {"n": 64, "title": "Pasta Dinner Ready to Go", "url": "/gift-baskets/064-pasta-dinner-ready-to-go/", "photo": "064-pasta-dinner-ready-to-go.jpg", "pages": ["/holidays/rosh-hashanah/", "/holidays/sukkot/", "/holidays/hanukkah/", "/holidays/tu-bishvat/", "/holidays/purim/", "/occasions/just-because/", "/occasions/picnic-and-dinner/"]}, {"n": 65, "title": "Baking Day", "url": "/gift-baskets/065-baking-day/", "photo": "065-baking-day-old.jpg", "pages": ["/occasions/winter/", "/holidays/rosh-hashanah/", "/holidays/hanukkah/", "/holidays/purim/", "/occasions/just-because/", "/occasions/picnic-and-dinner/"]}, {"n": 66, "title": "Dreamin' of an Elegant Holiday", "url": "/gift-baskets/066-dreamin-of-an-elegant-holiday/", "photo": "066-dreamin-of-an-elegant-holiday.jpg", "pages": ["/occasions/winter/", "/holidays/christmas/", "/occasions/wedding/"]}, {"n": 67, "title": "Winters Baking Day for Child", "url": "/gift-baskets/067-winters-baking-day-for-child/", "photo": "067-winters-baking-day-for-child.jpg", "pages": ["/occasions/winter/", "/holidays/rosh-hashanah/", "/holidays/hanukkah/", "/holidays/purim/", "/occasions/just-because/", "/occasions/fun-stuff/", "/occasions/picnic-and-dinner/"]}, {"n": 68, "title": "Baking Day for Adults", "url": "/gift-baskets/068-baking-day-for-adults/", "photo": "068-baking-day-for-adults.jpg", "pages": ["/occasions/winter/", "/holidays/rosh-hashanah/", "/holidays/hanukkah/", "/holidays/purim/", "/occasions/just-because/", "/occasions/fun-stuff/", "/occasions/picnic-and-dinner/"]}, {"n": 69, "title": "To-go Breakfast", "url": "/gift-baskets/069-to-go-breakfast/", "photo": "069-to-go-breakfast.jpg", "pages": ["/occasions/winter/", "/holidays/rosh-hashanah/", "/holidays/yom-kippur-break-the-fast/", "/holidays/hanukkah/", "/holidays/purim/", "/occasions/just-because/", "/occasions/good-morning/"]}, {"n": 70, "title": "To-go Pasta", "url": "/gift-baskets/070-to-go-pasta/", "photo": "070-to-go-pasta.jpg", "pages": ["/holidays/christmas/", "/occasions/just-because/"]}, {"n": 71, "title": "Cutting Boards", "url": "/gift-baskets/071-cutting-boards/", "photo": "071-cutting-boards.jpg", "pages": ["/holidays/fathers-day/", "/occasions/just-because/", "/occasions/picnic-and-dinner/"]}, {"n": 72, "title": "Let's Do Breakfast", "url": "/gift-baskets/072-lets-do-breakfast/", "photo": "072-lets-do-breakfast.jpg", "pages": ["/occasions/winter/", "/holidays/rosh-hashanah/", "/holidays/yom-kippur-break-the-fast/", "/holidays/sukkot/", "/holidays/hanukkah/", "/holidays/tu-bishvat/", "/holidays/purim/", "/occasions/just-because/", "/occasions/good-morning/"]}, {"n": 73, "title": "Picnic in the Rockies Holiday Style", "url": "/gift-baskets/073-picnic-in-the-rockies-holiday-style/", "photo": "073-picnic-in-the-rockies-holiday-style.jpg", "pages": ["/occasions/winter/", "/holidays/christmas/"]}, {"n": 74, "title": "Holiday Sleigh", "url": "/gift-baskets/074-holiday-sleigh/", "photo": "074-holiday-sleigh.jpg", "pages": ["/occasions/winter/", "/holidays/christmas/"]}, {"n": 75, "title": "Fireside", "url": "/gift-baskets/075-fireside/", "photo": "075-fireside.jpg", "pages": ["/occasions/winter/", "/holidays/rosh-hashanah/", "/holidays/hanukkah/", "/holidays/purim/", "/occasions/just-because/", "/occasions/picnic-and-dinner/"]}, {"n": 76, "title": "Chocolatier", "url": "/gift-baskets/076-chocolatier/", "photo": "076-chocolatier.jpg", "pages": ["/holidays/new-years-day/", "/holidays/thanksgiving/", "/holidays/christmas/", "/holidays/rosh-hashanah/", "/holidays/hanukkah/", "/holidays/purim/", "/occasions/just-because/"]}, {"n": 77, "title": "To-go Snow", "url": "/gift-baskets/077-to-go-snow/", "photo": "077-to-go-snow.jpg", "pages": ["/occasions/winter/", "/holidays/christmas/", "/occasions/just-because/"]}, {"n": 78, "title": "Snowman in a Box", "url": "/gift-baskets/078-snowman-in-a-box/", "photo": "078-snowman-in-a-box.jpg", "pages": ["/occasions/winter/", "/holidays/christmas/"]}, {"n": 79, "title": "Spumoni Bunny Basket", "url": "/gift-baskets/079-spumoni-bunny-basket/", "photo": "079-spumoni-bunny-basket.jpg", "pages": ["/occasions/spring/", "/holidays/easter/"]}, {"n": 80, "title": "Spa Bunny Basket", "url": "/gift-baskets/080-spa-bunny-basket/", "photo": "080-spa-bunny-basket.jpg", "pages": ["/occasions/spring/", "/holidays/valentines-day/", "/holidays/easter/", "/holidays/mothers-day/", "/occasions/birthday/", "/occasions/just-because/"]}, {"n": 81, "title": "The Bunny is the Basket", "url": "/gift-baskets/081-the-bunny-is-the-basket/", "photo": "081-the-bunny-is-the-basket.jpg", "pages": ["/occasions/spring/", "/holidays/easter/"]}, {"n": 82, "title": "Double Your Bunnies, Double Your Fun Basket", "url": "/gift-baskets/082-double-your-bunnies-double-your-fun-basket/", "photo": "082-double-your-bunnies-double-your-fun-basket.jpg", "pages": ["/occasions/spring/", "/holidays/easter/"]}, {"n": 83, "title": "Photo File Box", "url": "/gift-baskets/083-photo-file-box/", "photo": "083-photo-file-box.jpg", "pages": ["/holidays/mothers-day/", "/occasions/birthday/", "/occasions/just-because/"]}, {"n": 84, "title": "Junior Birthday Celebration", "url": "/gift-baskets/084-junior-birthday-celebration/", "photo": "084-junior-birthday-celebration.jpg", "pages": ["/occasions/birthday/", "/occasions/just-because/"]}, {"n": 85, "title": "Reflect", "url": "/gift-baskets/085-reflect/", "photo": "085-reflect.jpg", "pages": ["/occasions/just-because/"]}, {"n": 86, "title": "How Does Your Garden Grow?", "url": "/gift-baskets/086-how-does-your-garden-grow/", "photo": "086-how-does-your-garden-grow.jpg", "pages": ["/occasions/spring/", "/occasions/summer/", "/holidays/administrative-professionals-day/", "/holidays/mothers-day/", "/occasions/just-because/"]}, {"n": 87, "title": "Pamper Her", "url": "/gift-baskets/087-pamper-her/", "photo": "087-pamper-her.jpg", "pages": ["/holidays/valentines-day/", "/holidays/mothers-day/", "/occasions/birthday/", "/occasions/just-because/"]}, {"n": 88, "title": "Mothers Luggage", "url": "/gift-baskets/088-mothers-luggage/", "photo": "088-mothers-luggage.jpg", "pages": ["/occasions/winter/", "/holidays/mothers-day/", "/holidays/rosh-hashanah/", "/holidays/hanukkah/", "/holidays/purim/", "/occasions/just-because/"]}, {"n": 89, "title": "Local's Favorite - Rustic", "url": "/gift-baskets/089-locals-favorite-rustic/", "photo": "089-locals-favorite-rustic.jpg", "pages": ["/occasions/spring/", "/occasions/summer/", "/occasions/winter/", "/holidays/fathers-day/", "/occasions/just-because/"]}, {"n": 90, "title": "Pasta Season", "url": "/gift-baskets/090-pasta-season/", "photo": "090-pasta-season.jpg", "pages": ["/holidays/rosh-hashanah/", "/holidays/hanukkah/", "/holidays/purim/", "/occasions/just-because/", "/occasions/picnic-and-dinner/"]}, {"n": 91, "title": "Utah for all Season", "url": "/gift-baskets/091-utah-for-all-season/", "photo": "091-utah-for-all-season.jpg", "pages": ["/holidays/christmas/", "/holidays/rosh-hashanah/", "/holidays/hanukkah/", "/holidays/purim/", "/occasions/just-because/"]}, {"n": 92, "title": "Office Basket", "url": "/gift-baskets/092-office-basket/", "photo": "092-office-basket.jpg", "pages": ["/holidays/administrative-professionals-day/", "/holidays/rosh-hashanah/", "/holidays/sukkot/", "/holidays/hanukkah/", "/holidays/tu-bishvat/", "/holidays/purim/", "/holidays/shavuot/", "/occasions/just-because/", "/occasions/corporate-gifting/"]}, {"n": 93, "title": "Birthday Bash", "url": "/gift-baskets/093-birthday-bash/", "photo": "093-birthday-bash.jpg", "pages": ["/holidays/rosh-hashanah/", "/holidays/hanukkah/", "/holidays/purim/", "/occasions/birthday/", "/occasions/just-because/"]}, {"n": 94, "title": "Breakfast Mixer", "url": "/gift-baskets/094-breakfast-mixer/", "photo": "094-breakfast-mixer.jpg", "pages": ["/holidays/rosh-hashanah/", "/holidays/yom-kippur-break-the-fast/", "/holidays/hanukkah/", "/holidays/purim/", "/occasions/just-because/", "/occasions/good-morning/"]}, {"n": 95, "title": "Cheery Cherry & Chocolate", "url": "/gift-baskets/095-cheery-cherry-and-chocolate/", "photo": "095-cheery-cherry-and-chocolate.jpg", "pages": ["/holidays/administrative-professionals-day/", "/holidays/rosh-hashanah/", "/holidays/sukkot/", "/holidays/hanukkah/", "/holidays/tu-bishvat/", "/holidays/purim/", "/occasions/birthday/", "/occasions/just-because/"]}, {"n": 96, "title": "Truckin? Down the Highway", "url": "/gift-baskets/096-truckin-down-the-highway/", "photo": "096-truckin-down-the-highway.jpg", "pages": ["/holidays/fathers-day/", "/holidays/rosh-hashanah/", "/holidays/hanukkah/", "/holidays/purim/", "/occasions/just-because/"]}, {"n": 97, "title": "Chirp Chirp", "url": "/gift-baskets/097-chirp-chirp/", "photo": "097-chirp-chirp.jpg", "pages": ["/occasions/spring/", "/holidays/easter/", "/holidays/administrative-professionals-day/", "/holidays/mothers-day/", "/occasions/birthday/"]}, {"n": 98, "title": "Polka Dot Boxes", "url": "/gift-baskets/098-polka-dot-boxes/", "photo": "098-polka-dot-boxes.jpg", "pages": ["/holidays/christmas/", "/occasions/just-because/"]}, {"n": 99, "title": "Pasta Party Fun", "url": "/gift-baskets/099-pasta-party-fun/", "photo": "099-pasta-party-fun.jpg", "pages": ["/holidays/rosh-hashanah/", "/holidays/hanukkah/", "/holidays/purim/", "/occasions/just-because/", "/occasions/picnic-and-dinner/"]}, {"n": 100, "title": "Pasta Primo", "url": "/gift-baskets/100-pasta-primo/", "photo": "100-pasta-primo.jpg", "pages": ["/occasions/just-because/", "/occasions/picnic-and-dinner/"]}, {"n": 101, "title": "Locals Favorite", "url": "/gift-baskets/101-locals-favorite/", "photo": "101-locals-favorite.jpg", "pages": ["/holidays/rosh-hashanah/", "/holidays/sukkot/", "/holidays/hanukkah/", "/holidays/tu-bishvat/", "/holidays/purim/", "/occasions/just-because/"]}, {"n": 102, "title": "Oh, so Cute!", "url": "/gift-baskets/102-oh-so-cute/", "photo": "102-oh-so-cute.jpg", "pages": ["/occasions/winter/", "/holidays/christmas/", "/holidays/rosh-hashanah/", "/holidays/hanukkah/", "/holidays/purim/", "/occasions/just-because/"]}, {"n": 103, "title": "Holiday Breakfast", "url": "/gift-baskets/103-holiday-breakfast/", "photo": "103-holiday-breakfast.jpg", "pages": ["/occasions/winter/", "/holidays/christmas/"]}, {"n": 104, "title": "Silver and Gold", "url": "/gift-baskets/104-silver-and-gold/", "photo": "104-silver-and-gold.jpg", "pages": ["/occasions/winter/", "/holidays/christmas/"]}, {"n": 105, "title": "Deer Cutting Board", "url": "/gift-baskets/105-deer-cutting-board/", "photo": "105-deer-cutting-board.jpg", "pages": ["/holidays/fathers-day/", "/holidays/christmas/", "/holidays/rosh-hashanah/", "/holidays/hanukkah/", "/holidays/purim/", "/holidays/shavuot/", "/occasions/just-because/"]}, {"n": 106, "title": "Great Way to Ship", "url": "/gift-baskets/106-great-way-to-ship/", "photo": "106-great-way-to-ship.jpg", "pages": ["/holidays/christmas/", "/occasions/just-because/", "/occasions/corporate-gifting/"]}, {"n": 107, "title": "Gardening Box", "url": "/gift-baskets/107-gardening-box/", "photo": "107-gardening-box.jpg", "pages": ["/occasions/spring/", "/occasions/summer/", "/holidays/mothers-day/", "/occasions/just-because/"]}, {"n": 108, "title": "Bath and Garden", "url": "/gift-baskets/108-bath-and-garden/", "photo": "108-bath-and-garden.jpg", "pages": ["/occasions/spring/", "/occasions/summer/", "/holidays/valentines-day/", "/holidays/mothers-day/", "/occasions/birthday/", "/occasions/just-because/"]}, {"n": 109, "title": "Oval Planter", "url": "/gift-baskets/109-oval-planter/", "photo": "109-oval-planter.jpg", "pages": ["/occasions/spring/", "/holidays/administrative-professionals-day/", "/holidays/mothers-day/", "/occasions/just-because/"]}, {"n": 110, "title": "Napkin Holder", "url": "/gift-baskets/110-napkin-holder/", "photo": "110-napkin-holder.jpg", "pages": ["/holidays/rosh-hashanah/", "/holidays/hanukkah/", "/holidays/purim/", "/occasions/just-because/", "/occasions/picnic-and-dinner/"]}, {"n": 111, "title": "Joe To Go", "url": "/gift-baskets/111-joe-to-go/", "photo": "111-joe-to-go.jpg", "pages": ["/holidays/rosh-hashanah/", "/holidays/hanukkah/", "/holidays/purim/", "/occasions/just-because/", "/occasions/good-morning/"]}, {"n": 112, "title": "Breakfast To Go", "url": "/gift-baskets/112-breakfast-to-go/", "photo": "112-breakfast-to-go.jpg", "pages": ["/occasions/winter/", "/holidays/yom-kippur-break-the-fast/", "/occasions/just-because/", "/occasions/good-morning/"]}, {"n": 113, "title": "Chocolate Chocolate & more Chocolate", "url": "/gift-baskets/113-chocolate-chocolate-and-more-chocolate/", "photo": "113-chocolate-chocolate-and-more-chocolate.jpg", "pages": ["/occasions/winter/", "/holidays/rosh-hashanah/", "/holidays/sukkot/", "/holidays/hanukkah/", "/holidays/tu-bishvat/", "/holidays/purim/", "/occasions/birthday/", "/occasions/just-because/"]}, {"n": 114, "title": "Snuggle In", "url": "/gift-baskets/114-snuggle-in/", "photo": "114-snuggle-in.jpg", "pages": ["/occasions/winter/", "/holidays/rosh-hashanah/", "/holidays/sukkot/", "/holidays/hanukkah/", "/holidays/tu-bishvat/", "/holidays/purim/", "/occasions/just-because/", "/occasions/picnic-and-dinner/"]}, {"n": 115, "title": "Howdy Pardner", "url": "/gift-baskets/115-howdy-pardner/", "photo": "115-howdy-pardner.jpg", "pages": ["/occasions/just-because/", "/occasions/fun-stuff/"]}, {"n": 116, "title": "Wood Cutting Boards", "url": "/gift-baskets/116-wood-cutting-boards/", "photo": "116-wood-cutting-boards.jpg", "pages": ["/holidays/fathers-day/", "/occasions/just-because/", "/occasions/picnic-and-dinner/"]}, {"n": 117, "title": "Cut The Cheese", "url": "/gift-baskets/117-cut-the-cheese/", "photo": "117-cut-the-cheese.jpg", "pages": ["/holidays/shavuot/", "/occasions/just-because/", "/occasions/picnic-and-dinner/"]}, {"n": 118, "title": "To Your Health", "url": "/gift-baskets/118-to-your-health/", "photo": "118-to-your-health.jpg", "pages": ["/holidays/rosh-hashanah/", "/holidays/sukkot/", "/holidays/hanukkah/", "/holidays/tu-bishvat/", "/holidays/purim/", "/occasions/just-because/"]}, {"n": 119, "title": "Bamboo Bowl", "url": "/gift-baskets/119-bamboo-bowl/", "photo": "119-bamboo-bowl.jpg", "pages": ["/holidays/christmas/", "/holidays/rosh-hashanah/", "/holidays/sukkot/", "/holidays/hanukkah/", "/holidays/tu-bishvat/", "/holidays/purim/", "/holidays/shavuot/", "/occasions/just-because/"]}, {"n": 120, "title": "Holiday Centerpieces", "url": "/gift-baskets/120-holiday-centerpieces/", "photo": "120-holiday-centerpieces.jpg", "pages": ["/occasions/winter/", "/holidays/thanksgiving/", "/holidays/christmas/"]}, {"n": 121, "title": "Going Green Picnic", "url": "/gift-baskets/121-going-green-picnic/", "photo": "121-going-green-picnic.jpg", "pages": ["/occasions/summer/", "/occasions/winter/", "/holidays/memorial-day/", "/holidays/independence-day/", "/holidays/labor-day/", "/holidays/rosh-hashanah/", "/holidays/sukkot/", "/holidays/hanukkah/", "/holidays/tu-bishvat/", "/holidays/purim/", "/holidays/shavuot/", "/occasions/just-because/", "/occasions/picnic-and-dinner/"]}, {"n": 122, "title": "Locals Favorite Canoe", "url": "/gift-baskets/122-locals-favorite-canoe/", "photo": "122-locals-favorite-canoe.jpg", "pages": ["/holidays/christmas/", "/occasions/just-because/"]}, {"n": 123, "title": "Ski The Rockies", "url": "/gift-baskets/123-ski-the-rockies/", "photo": "123-ski-the-rockies.jpg", "pages": ["/occasions/winter/", "/holidays/christmas/", "/holidays/rosh-hashanah/", "/holidays/hanukkah/", "/holidays/purim/", "/occasions/birthday/", "/occasions/just-because/"]}, {"n": 124, "title": "Holiday Office Basket", "url": "/gift-baskets/124-holiday-office-basket/", "photo": "124-holiday-office-basket.jpg", "pages": ["/occasions/winter/", "/holidays/christmas/"]}, {"n": 125, "title": "Pasta To Go", "url": "/gift-baskets/125-pasta-to-go/", "photo": "125-pasta-to-go.jpg", "pages": ["/holidays/rosh-hashanah/", "/holidays/sukkot/", "/holidays/hanukkah/", "/holidays/tu-bishvat/", "/holidays/purim/", "/occasions/just-because/", "/occasions/picnic-and-dinner/"]}, {"n": 126, "title": "Moosing You...", "url": "/gift-baskets/126-moosing-you/", "photo": "126-moosing-you.jpg", "pages": ["/holidays/christmas/", "/occasions/just-because/"]}, {"n": 127, "title": "Beary Good Picnic Basket", "url": "/gift-baskets/127-beary-good-picnic-basket/", "photo": "127-beary-good-picnic-basket.jpg", "pages": ["/occasions/summer/", "/occasions/winter/", "/holidays/memorial-day/", "/holidays/independence-day/", "/holidays/labor-day/", "/holidays/rosh-hashanah/", "/holidays/hanukkah/", "/holidays/purim/", "/occasions/just-because/", "/occasions/picnic-and-dinner/"]}, {"n": 128, "title": "A Winter Holiday Bowl", "url": "/gift-baskets/128-a-winter-holiday-bowl/", "photo": "128-a-winter-holiday-bowl.jpg", "pages": ["/occasions/winter/", "/holidays/christmas/"]}, {"n": 129, "title": "Coffee & Chocolate", "url": "/gift-baskets/129-coffee-and-chocolate/", "photo": "129-coffee-and-chocolate.jpg", "pages": ["/holidays/rosh-hashanah/", "/holidays/sukkot/", "/holidays/hanukkah/", "/holidays/tu-bishvat/", "/holidays/purim/", "/occasions/birthday/", "/occasions/just-because/", "/occasions/good-morning/", "/occasions/picnic-and-dinner/"]}, {"n": 130, "title": "Spring Bird Planter", "url": "/gift-baskets/130-spring-bird-planter/", "photo": "130-spring-bird-planter.jpg", "pages": ["/occasions/spring/", "/holidays/administrative-professionals-day/", "/holidays/mothers-day/", "/occasions/just-because/"]}, {"n": 131, "title": "Welcome Bags and Baskets", "url": "/gift-baskets/131-welcome-bags-and-baskets/", "photo": "131-welcome-bags-and-baskets.jpg", "pages": ["/holidays/rosh-hashanah/", "/holidays/sukkot/", "/holidays/hanukkah/", "/holidays/tu-bishvat/", "/holidays/purim/", "/occasions/just-because/", "/occasions/corporate-gifting/"]}, {"n": 132, "title": "Snow Day", "url": "/gift-baskets/132-snow-day/", "photo": "132-snow-day.jpg", "pages": ["/occasions/winter/", "/holidays/christmas/", "/occasions/just-because/"]}, {"n": 133, "title": "Local's Favorite 2013", "url": "/gift-baskets/133-locals-favorite-2013/", "photo": "133-locals-favorite-2013.jpg", "pages": ["/occasions/just-because/"]}, {"n": 134, "title": "Red Bird Box", "url": "/gift-baskets/134-red-bird-box/", "photo": "134-red-bird-box.jpg", "pages": ["/occasions/spring/", "/holidays/mothers-day/", "/holidays/christmas/", "/occasions/just-because/"]}, {"n": 135, "title": "Wreaths & more Wreaths", "url": "/gift-baskets/135-wreaths-and-more-wreaths/", "photo": "135-wreaths-and-more-wreaths.jpg", "pages": ["/occasions/spring/", "/holidays/mothers-day/", "/holidays/christmas/", "/holidays/rosh-hashanah/", "/holidays/hanukkah/", "/holidays/purim/", "/occasions/just-because/"]}, {"n": 136, "title": "Stacker Boxes", "url": "/gift-baskets/136-stacker-boxes/", "photo": "136-stacker-boxes.jpg", "pages": ["/holidays/christmas/", "/occasions/just-because/"]}, {"n": 137, "title": "Picnic for Two", "url": "/gift-baskets/137-picnic-for-two/", "photo": "137-picnic-for-two.jpg", "pages": ["/occasions/summer/", "/holidays/memorial-day/", "/holidays/independence-day/", "/holidays/labor-day/", "/occasions/just-because/", "/occasions/picnic-and-dinner/"]}, {"n": 138, "title": "Stuff", "url": "/gift-baskets/138-stuff/", "photo": "138-stuff.jpg", "pages": ["/holidays/christmas/", "/holidays/rosh-hashanah/", "/holidays/sukkot/", "/holidays/hanukkah/", "/holidays/tu-bishvat/", "/holidays/purim/", "/occasions/just-because/"]}, {"n": 139, "title": "Cozy Up", "url": "/gift-baskets/139-cozy-up/", "photo": "139-cozy-up.jpg", "pages": ["/occasions/winter/", "/occasions/just-because/", "/occasions/picnic-and-dinner/"]}, {"n": 140, "title": "Checkers or Tic Tac Toe Anyone?", "url": "/gift-baskets/140-checkers-or-tic-tac-toe-anyone/", "photo": "140-checkers-or-tic-tac-toe-anyone.jpg", "pages": ["/occasions/birthday/", "/occasions/just-because/", "/occasions/fun-stuff/"]}, {"n": 141, "title": "Birch Log", "url": "/gift-baskets/141-birch-log/", "photo": "141-birch-log.jpg", "pages": ["/holidays/administrative-professionals-day/", "/holidays/mothers-day/", "/holidays/sukkot/", "/holidays/tu-bishvat/", "/occasions/just-because/", "/occasions/wedding/"]}, {"n": 142, "title": "Fresh", "url": "/gift-baskets/142-fresh/", "photo": "142-fresh.jpg", "pages": ["/occasions/spring/", "/holidays/mothers-day/", "/holidays/rosh-hashanah/", "/holidays/hanukkah/", "/holidays/purim/", "/occasions/birthday/", "/occasions/just-because/", "/occasions/wedding/"]}, {"n": 143, "title": "Garden Tote", "url": "/gift-baskets/143-garden-tote/", "photo": "143-garden-tote.jpg", "pages": ["/occasions/spring/", "/occasions/summer/", "/holidays/mothers-day/", "/occasions/just-because/"]}, {"n": 144, "title": "Planter for Summer", "url": "/gift-baskets/144-planter-for-summer/", "photo": "144-planter-for-summer.jpg", "pages": ["/occasions/spring/", "/occasions/summer/", "/holidays/mothers-day/", "/occasions/just-because/"]}, {"n": 145, "title": "Summer Wreath", "url": "/gift-baskets/145-summer-wreath/", "photo": "145-summer-wreath.jpg", "pages": ["/occasions/spring/", "/occasions/summer/", "/holidays/mothers-day/", "/holidays/rosh-hashanah/", "/holidays/hanukkah/", "/holidays/purim/", "/occasions/just-because/"]}, {"n": 146, "title": "Daisy Planter for Mom", "url": "/gift-baskets/146-daisy-planter-for-mom/", "photo": "146-daisy-planter-for-mom.jpg", "pages": ["/occasions/spring/", "/occasions/summer/", "/holidays/mothers-day/", "/occasions/just-because/"]}, {"n": 147, "title": "How Sweet", "url": "/gift-baskets/147-how-sweet/", "photo": "147-how-sweet.jpg", "pages": ["/holidays/mothers-day/", "/holidays/rosh-hashanah/", "/holidays/hanukkah/", "/holidays/purim/", "/occasions/birthday/", "/occasions/just-because/", "/occasions/fun-stuff/"]}, {"n": 148, "title": "Bamboo Tubes", "url": "/gift-baskets/148-bamboo-tubes/", "photo": "148-bamboo-tubes.jpg", "pages": ["/holidays/valentines-day/", "/holidays/administrative-professionals-day/", "/holidays/mothers-day/", "/occasions/just-because/"]}, {"n": 149, "title": "A Heavenly Spa Experience", "url": "/gift-baskets/149-a-heavenly-spa-experience/", "photo": "149-a-heavenly-spa-experience.jpg", "pages": ["/holidays/valentines-day/", "/holidays/mothers-day/", "/occasions/birthday/", "/occasions/just-because/", "/occasions/spa-baskets/"]}, {"n": 150, "title": "Wreath Basket", "url": "/gift-baskets/150-wreath-basket/", "photo": "150-wreath-basket.jpg", "pages": ["/occasions/spring/", "/holidays/mothers-day/", "/holidays/christmas/", "/holidays/rosh-hashanah/", "/holidays/hanukkah/", "/holidays/purim/", "/occasions/just-because/"]}, {"n": 151, "title": "Berry Box - Great for Shipping", "url": "/gift-baskets/151-berry-box-great-for-shipping/", "photo": "151-berry-box-great-for-shipping.jpg", "pages": ["/holidays/christmas/", "/occasions/just-because/"]}, {"n": 152, "title": "Holiday Shipping Boxes", "url": "/gift-baskets/152-holiday-shipping-boxes/", "photo": "152-holiday-shipping-boxes.jpg", "pages": ["/occasions/winter/", "/holidays/christmas/"]}, {"n": 153, "title": "Christmas Morning", "url": "/gift-baskets/153-christmas-morning/", "photo": "153-christmas-morning.jpg", "pages": ["/occasions/winter/", "/holidays/christmas/"]}, {"n": 154, "title": "Garden in a pot", "url": "/gift-baskets/154-garden-in-a-pot/", "photo": "154-garden-in-a-pot.jpg", "pages": ["/occasions/spring/", "/occasions/summer/", "/holidays/mothers-day/", "/occasions/just-because/"]}, {"n": 155, "title": "Pink Golf Cooler", "url": "/gift-baskets/155-pink-golf-cooler/", "photo": "155-pink-golf-cooler.jpg", "pages": ["/occasions/spring/", "/occasions/summer/", "/holidays/mothers-day/", "/holidays/fathers-day/", "/occasions/just-because/"]}, {"n": 156, "title": "Colorful Colanders", "url": "/gift-baskets/156-colorful-colanders/", "photo": "156-colorful-colanders.jpg", "pages": ["/holidays/rosh-hashanah/", "/holidays/hanukkah/", "/holidays/purim/", "/holidays/shavuot/", "/occasions/just-because/", "/occasions/picnic-and-dinner/"]}, {"n": 157, "title": "Good Morning", "url": "/gift-baskets/157-good-morning/", "photo": "157-good-morning.jpg", "pages": ["/occasions/winter/", "/occasions/just-because/", "/occasions/good-morning/"]}, {"n": 158, "title": "Bright & Happy", "url": "/gift-baskets/158-bright-and-happy/", "photo": "158-bright-and-happy.jpg", "pages": ["/holidays/rosh-hashanah/", "/holidays/sukkot/", "/holidays/hanukkah/", "/holidays/tu-bishvat/", "/holidays/purim/", "/occasions/just-because/", "/occasions/corporate-gifting/"]}, {"n": 159, "title": "Little Brown Boxes", "url": "/gift-baskets/159-little-brown-boxes/", "photo": "159-little-brown-boxes.jpg", "pages": ["/holidays/rosh-hashanah/", "/holidays/sukkot/", "/holidays/hanukkah/", "/holidays/tu-bishvat/", "/holidays/purim/", "/occasions/just-because/", "/occasions/corporate-gifting/"]}, {"n": 160, "title": "Birch Canoes", "url": "/gift-baskets/160-birch-canoes/", "photo": "160-birch-canoes.jpg", "pages": ["/occasions/just-because/"]}, {"n": 161, "title": "Canoes for Christmas", "url": "/gift-baskets/161-canoes-for-christmas/", "photo": "161-canoes-for-christmas.jpg", "pages": ["/occasions/winter/", "/holidays/christmas/"]}, {"n": 162, "title": "Moose Cutting Board", "url": "/gift-baskets/162-moose-cutting-board/", "photo": "162-moose-cutting-board.jpg", "pages": ["/holidays/fathers-day/", "/occasions/just-because/", "/occasions/corporate-gifting/"]}, {"n": 163, "title": "Birch Canoes", "url": "/gift-baskets/163-birch-canoes/", "photo": "163-birch-canoes.jpg", "pages": ["/holidays/mothers-day/", "/holidays/christmas/", "/occasions/just-because/", "/occasions/fun-stuff/", "/occasions/wedding/"]}, {"n": 164, "title": "Great Little Gift", "url": "/gift-baskets/164-great-little-gift/", "photo": "164-great-little-gift.jpg", "pages": ["/holidays/administrative-professionals-day/", "/occasions/just-because/", "/occasions/corporate-gifting/"]}, {"n": 165, "title": "Silver Star  Buckets", "url": "/gift-baskets/165-silver-star-buckets/", "photo": "165-silver-star-buckets.jpg", "pages": ["/occasions/winter/", "/holidays/christmas/", "/occasions/corporate-gifting/"]}, {"n": 166, "title": "Winter Wonderland", "url": "/gift-baskets/166-winter-wonderland/", "photo": "166-winter-wonderland.jpg", "pages": ["/occasions/winter/", "/holidays/christmas/"]}, {"n": 167, "title": "Valentine Box", "url": "/gift-baskets/167-valentine-box/", "photo": "167-valentine-box.jpg", "pages": ["/holidays/valentines-day/"]}, {"n": 168, "title": "Breakfast for my Valentine", "url": "/gift-baskets/168-breakfast-for-my-valentine/", "photo": "168-breakfast-for-my-valentine.jpg", "pages": ["/occasions/winter/", "/holidays/valentines-day/"]}, {"n": 169, "title": "Chocolates for my Valentine", "url": "/gift-baskets/169-chocolates-for-my-valentine/", "photo": "169-chocolates-for-my-valentine.jpg", "pages": ["/holidays/valentines-day/", "/occasions/birthday/"]}, {"n": 170, "title": "The Ultimate Gift", "url": "/gift-baskets/170-the-ultimate-gift/", "photo": "170-the-ultimate-gift.jpg", "pages": ["/holidays/christmas/", "/holidays/shavuot/", "/occasions/just-because/"]}, {"n": 171, "title": "All Shiny & Bright", "url": "/gift-baskets/171-all-shiny-and-bright/", "photo": "171-all-shiny-and-bright.jpg", "pages": ["/occasions/winter/", "/holidays/christmas/", "/occasions/corporate-gifting/"]}, {"n": 172, "title": "Gift giving at its best", "url": "/gift-baskets/172-gift-giving-at-its-best/", "photo": "172-gift-giving-at-its-best.jpg", "pages": ["/holidays/administrative-professionals-day/", "/occasions/just-because/"]}, {"n": 173, "title": "Two-Bucket Snack & Flower Gift Set", "url": "/gift-baskets/173-two-bucket-snack-and-flower-gift-set/", "photo": "173-concavo-cheese-board.jpg", "pages": ["/occasions/spring/", "/occasions/summer/", "/holidays/administrative-professionals-day/", "/holidays/mothers-day/", "/occasions/birthday/", "/occasions/just-because/", "/occasions/executive-gifts/"]}, {"n": 174, "title": "Garden Tray Gift", "url": "/gift-baskets/174-garden-tray-gift/", "photo": "174-garden-tray-gift-photo-204.jpg", "pages": ["/occasions/spring/", "/holidays/mothers-day/", "/occasions/just-because/"]}, {"n": 175, "title": "Join the Potty - Master Crapsman", "url": "/gift-baskets/175-join-the-potty-master-crapsman/", "photo": "175-join-the-potty-master-crapsman.jpg", "pages": ["/holidays/fathers-day/", "/occasions/just-because/", "/occasions/uncommon-gifts/"]}, {"n": 176, "title": "Get Poop Chocolates!", "url": "/gift-baskets/176-get-poop-chocolates/", "photo": "176-get-poop-chocolates.jpg", "pages": ["/holidays/fathers-day/", "/occasions/birthday/", "/occasions/just-because/", "/occasions/uncommon-gifts/"]}, {"n": 177, "title": "Cast Iron Skillet", "url": "/gift-baskets/177-cast-iron-skillet/", "photo": "177-cast-iron-skillet.jpg", "pages": ["/holidays/fathers-day/", "/holidays/rosh-hashanah/", "/holidays/hanukkah/", "/holidays/purim/", "/occasions/just-because/", "/occasions/home-fragrances/"]}, {"n": 178, "title": "Scented Soap Bars - Utah's Own", "url": "/gift-baskets/178-scented-soap-bars-utahs-own/", "photo": "178-scented-soap-bars-utahs-own.jpg", "pages": ["/holidays/valentines-day/", "/holidays/mothers-day/", "/occasions/birthday/", "/occasions/just-because/", "/occasions/body-fragrances/"]}, {"n": 179, "title": "17 Inch Tall White Wash Double Arrow Sign with Chalkboard", "url": "/gift-baskets/179-17-inch-tall-white-wash-double-arrow-sign-with-chalkboard/", "photo": "179-17-inch-tall-white-wash-double-arrow-sign-with-c.jpg", "pages": ["/occasions/birthday/", "/occasions/just-because/"]}, {"n": 180, "title": "Cherry Blossom Spa Basket", "url": "/gift-baskets/180-cherry-blossom-spa-basket/", "photo": "180-cherry-blossom-spa-basket.jpg", "pages": ["/holidays/valentines-day/", "/holidays/administrative-professionals-day/", "/holidays/mothers-day/", "/occasions/birthday/", "/occasions/just-because/", "/occasions/spa-baskets/"]}, {"n": 181, "title": "Sea Shore Gift Set", "url": "/gift-baskets/181-sea-shore-gift-set/", "photo": "181-sea-shore-gift-set.jpg", "pages": ["/holidays/valentines-day/", "/holidays/mothers-day/", "/occasions/birthday/", "/occasions/just-because/"]}, {"n": 182, "title": "Floral Boxed Bath Set", "url": "/gift-baskets/182-floral-boxed-bath-set/", "photo": "182-picnic-basket-medley.jpg", "pages": ["/holidays/valentines-day/", "/holidays/mothers-day/", "/occasions/birthday/", "/occasions/just-because/"]}, {"n": 183, "title": "Hydrangea Gift Set", "url": "/gift-baskets/183-hydrangea-gift-set/", "photo": "183-hydrangea-gift-set.jpg", "pages": ["/holidays/valentines-day/", "/holidays/mothers-day/", "/occasions/birthday/", "/occasions/just-because/"]}, {"n": 184, "title": "Brush Set", "url": "/gift-baskets/184-brush-set/", "photo": "184-brush-set.jpg", "pages": ["/holidays/valentines-day/", "/holidays/mothers-day/", "/occasions/birthday/", "/occasions/just-because/"]}, {"n": 185, "title": "Stuffed Bear Spa Set", "url": "/gift-baskets/185-stuffed-bear-spa-set/", "photo": "185-stuffed-bear-spa-set.jpg", "pages": ["/holidays/valentines-day/", "/holidays/mothers-day/", "/occasions/birthday/", "/occasions/just-because/"]}, {"n": 186, "title": "Deluxe Spa Set", "url": "/gift-baskets/186-deluxe-spa-set/", "photo": "186-deluxe-spa-set.jpg", "pages": ["/holidays/valentines-day/", "/holidays/mothers-day/", "/occasions/birthday/", "/occasions/just-because/"]}, {"n": 187, "title": "3 Piece Bath Set", "url": "/gift-baskets/187-3-piece-bath-set/", "photo": "187-3-piece-bath-set.jpg", "pages": ["/holidays/valentines-day/", "/holidays/mothers-day/", "/occasions/birthday/", "/occasions/just-because/"]}, {"n": 188, "title": "10 Piece Spa Extravaganza", "url": "/gift-baskets/188-10-piece-spa-extravaganza/", "photo": "188-10-piece-spa-extravaganza.jpg", "pages": ["/holidays/valentines-day/", "/holidays/mothers-day/", "/occasions/birthday/", "/occasions/just-because/"]}, {"n": 189, "title": "Vanilla Passion in Silver Oval Tin", "url": "/gift-baskets/189-vanilla-passion-in-silver-oval-tin/", "photo": "189-vanilla-passion-in-silver-oval-tin.jpg", "pages": ["/holidays/valentines-day/", "/holidays/mothers-day/", "/occasions/birthday/", "/occasions/just-because/", "/occasions/spa-baskets/"]}, {"n": 190, "title": "Hawaiian Orchid With Lid", "url": "/gift-baskets/190-hawaiian-orchid-with-lid/", "photo": "190-hawaiian-orchid-with-lid.jpg", "pages": ["/holidays/valentines-day/", "/holidays/mothers-day/", "/occasions/birthday/", "/occasions/just-because/", "/occasions/spa-baskets/"]}, {"n": 191, "title": "Cherry Blossom With Lid", "url": "/gift-baskets/191-cherry-blossom-with-lid/", "photo": "191-cherry-blossom-with-lid.jpg", "pages": ["/holidays/valentines-day/", "/holidays/mothers-day/", "/occasions/birthday/", "/occasions/just-because/", "/occasions/spa-baskets/"]}, {"n": 192, "title": "Ocean Waters in Large Gold Chrome Caddy", "url": "/gift-baskets/192-ocean-waters-in-large-gold-chrome-caddy/", "photo": "192-ocean-waters-in-large-gold-chrome-caddy.jpg", "pages": ["/holidays/valentines-day/", "/holidays/mothers-day/", "/occasions/birthday/", "/occasions/just-because/"]}, {"n": 193, "title": "Vanilla Passion in Large Gold Chrome Caddy", "url": "/gift-baskets/193-vanilla-passion-in-large-gold-chrome-caddy/", "photo": "193-vanilla-passion-in-large-gold-chrome-caddy.jpg", "pages": ["/holidays/valentines-day/", "/holidays/mothers-day/", "/occasions/birthday/", "/occasions/just-because/"]}, {"n": 194, "title": "Green Froggy Spa Set", "url": "/gift-baskets/194-green-froggy-spa-set/", "photo": "194-green-froggy-spa-set.jpg", "pages": ["/holidays/valentines-day/", "/holidays/mothers-day/", "/occasions/birthday/", "/occasions/just-because/"]}, {"n": 195, "title": "Foaming Bath Salts", "url": "/gift-baskets/195-foaming-bath-salts/", "photo": "195-foaming-bath-salts.jpg", "pages": ["/holidays/valentines-day/", "/holidays/mothers-day/", "/occasions/birthday/", "/occasions/just-because/"]}, {"n": 196, "title": "Botanical Bath Salt Teas", "url": "/gift-baskets/196-botanical-bath-salt-teas/", "photo": "196-botanical-bath-salt-teas.jpg", "pages": ["/holidays/valentines-day/", "/holidays/mothers-day/", "/occasions/birthday/", "/occasions/just-because/"]}, {"n": 197, "title": "Cool Golfer or is it Golf Cooler?", "url": "/gift-baskets/197-cool-golfer-or-is-it-golf-cooler/", "photo": "197-second-photo-cool-golfer-or-is-it-golf-cooler.jpg", "pages": ["/holidays/fathers-day/", "/occasions/just-because/"]}, {"n": 198, "title": "Pasta Primo", "url": "/gift-baskets/198-pasta-primo/", "photo": "198-second-photo-pasta-primo.jpg", "pages": ["/occasions/just-because/"]}, {"n": 199, "title": "A Little Pirate Admin Appreciation", "url": "/gift-baskets/199-a-little-pirate-admin-appreciation/", "photo": "199-a-little-pirate-admin-appreciation.jpg", "pages": ["/holidays/administrative-professionals-day/", "/holidays/rosh-hashanah/", "/holidays/hanukkah/", "/holidays/purim/", "/occasions/just-because/"]}, {"n": 200, "title": "Quarantine Survival Kit", "url": "/gift-baskets/200-quarantine-survival-kit/", "photo": "200-quarantine-survival-kit.jpg", "pages": ["/occasions/winter/", "/holidays/rosh-hashanah/", "/holidays/hanukkah/", "/holidays/purim/", "/occasions/just-because/"]}, {"n": 201, "title": "Beach or Snow Picnic Holiday Style", "url": "/gift-baskets/201-beach-or-snow-picnic-holiday-style/", "photo": "201-second-photo-beach-or-snow-picnic-holiday-style.jpg", "pages": ["/occasions/winter/", "/holidays/christmas/"]}, {"n": 202, "title": "Beach or Snow Picnic Holiday Style", "url": "/gift-baskets/202-beach-or-snow-picnic-holiday-style/", "photo": "202-beach-or-snow-picnic-holiday-style.jpg", "pages": ["/occasions/winter/", "/holidays/christmas/"]}, {"n": 203, "title": "Grandma Bait in the Winter", "url": "/gift-baskets/203-grandma-bait-in-the-winter/", "photo": "203-second-photo-grandma-bait-in-the-winter.jpg", "pages": ["/occasions/winter/", "/occasions/just-because/"]}, {"n": 204, "title": "Holiday Sleigh", "url": "/gift-baskets/204-holiday-sleigh/", "photo": "204-holiday-sleigh.jpg", "pages": ["/occasions/winter/", "/holidays/christmas/"]}, {"n": 205, "title": "Spa Splurge", "url": "/gift-baskets/205-spa-splurge/", "photo": "205-second-photo-spa-splurge.jpg", "pages": ["/holidays/valentines-day/", "/holidays/mothers-day/", "/occasions/birthday/", "/occasions/just-because/"]}, {"n": 206, "title": "Fruit Gift Bags - Large Order", "url": "/gift-baskets/206-fruit-gift-bags-large-order/", "photo": "206-fruit-gift-bags-large-order.jpg", "pages": ["/holidays/rosh-hashanah/", "/holidays/sukkot/", "/holidays/hanukkah/", "/holidays/tu-bishvat/", "/holidays/purim/", "/occasions/just-because/"]}, {"n": 207, "title": "Wrapped Basket with Pine Cones", "url": "/gift-baskets/207-wrapped-basket-with-pine-cones/", "photo": "207-wrapped-basket-with-pine-cones.jpg", "pages": ["/occasions/just-because/"]}, {"n": 208, "title": "Welcome Bags and Baskets", "url": "/gift-baskets/208-welcome-bags-and-baskets/", "photo": "208-second-photo-welcome-bags-and-baskets.jpg", "pages": ["/occasions/just-because/"]}, {"n": 209, "title": "Locals Favorite Canoe", "url": "/gift-baskets/209-locals-favorite-canoe/", "photo": "209-second-photo-locals-favorite-canoe.jpg", "pages": ["/occasions/just-because/"]}, {"n": 210, "title": "Bags and Baskets", "url": "/gift-baskets/210-bags-and-baskets/", "photo": "210-second-photo-bags-and-baskets.jpg", "pages": ["/occasions/just-because/"]}, {"n": 211, "title": "Local's Favorite", "url": "/gift-baskets/211-locals-favorite/", "photo": "211-locals-favorite.jpg", "pages": ["/occasions/just-because/"]}, {"n": 212, "title": "Local's Favorite - Elegant", "url": "/gift-baskets/212-locals-favorite-elegant/", "photo": "212-locals-favorite-elegant.jpg", "pages": ["/occasions/just-because/"]}, {"n": 213, "title": "Coffee Joe...", "url": "/gift-baskets/213-coffee-joe/", "photo": "213-coffee-joe.jpg", "pages": ["/holidays/rosh-hashanah/", "/holidays/hanukkah/", "/holidays/purim/", "/occasions/just-because/"]}, {"n": 214, "title": "Sand Trap Cheese Board", "url": "/gift-baskets/214-sand-trap-cheese-board/", "photo": "214-sand-trap-cheese-board.jpg", "pages": ["/holidays/fathers-day/", "/holidays/shavuot/", "/occasions/just-because/"]}, {"n": 215, "title": "Assorted Truffle Gift Set", "url": "/gift-baskets/215-assorted-truffle-gift-set/", "photo": "215-assorted-truffle-gift-set.jpg", "pages": ["/holidays/rosh-hashanah/", "/holidays/hanukkah/", "/holidays/purim/", "/occasions/birthday/", "/occasions/just-because/"]}, {"n": 216, "title": "Home Schooled Breakfast", "url": "/gift-baskets/216-home-schooled-breakfast/", "photo": "216-home-schooled-breakfast.jpg", "pages": ["/holidays/yom-kippur-break-the-fast/", "/occasions/just-because/"]}, {"n": 217, "title": "Quaran-tini", "url": "/gift-baskets/217-quaran-tini/", "photo": "217-quaran-tini.jpg", "pages": ["/occasions/just-because/"]}, {"n": 218, "title": "Jack O'Lantern Goodies Basket", "url": "/gift-baskets/218-jack-olantern-goodies-basket/", "photo": "218-jack-olantern-goodies-basket.jpg", "pages": ["/occasions/fall/", "/holidays/halloween/"]}, {"n": 219, "title": "Howdy Partner", "url": "/gift-baskets/219-howdy-partner/", "photo": "219-howdy-partner.jpg", "pages": ["/occasions/just-because/"]}, {"n": 220, "title": "Garden Tote Basket", "url": "/gift-baskets/220-garden-tote-basket/", "photo": "220-garden-tote-basket.jpg", "pages": ["/occasions/spring/", "/holidays/mothers-day/", "/occasions/just-because/"]}, {"n": 221, "title": "Christmas Basket", "url": "/gift-baskets/221-christmas-basket/", "photo": "221-christmas-basket.jpg", "pages": ["/occasions/winter/", "/holidays/christmas/"]}, {"n": 222, "title": "Cool Golfer or is it Golf Cooler?", "url": "/gift-baskets/222-cool-golfer-or-is-it-golf-cooler/", "photo": "222-second-photo-cool-golfer-or-is-it-golf-cooler.jpg", "pages": ["/holidays/fathers-day/", "/occasions/just-because/"]}, {"n": 223, "title": "Home Schooled Breakfast", "url": "/gift-baskets/223-home-schooled-breakfast/", "photo": "223-home-schooled-breakfast.jpg", "pages": ["/holidays/rosh-hashanah/", "/holidays/yom-kippur-break-the-fast/", "/holidays/sukkot/", "/holidays/hanukkah/", "/holidays/tu-bishvat/", "/holidays/purim/", "/occasions/just-because/"]}, {"n": 224, "title": "Chalk-It-Up Kid!", "url": "/gift-baskets/224-chalk-it-up-kid/", "photo": "224-chalk-it-up-kid.jpg", "pages": ["/holidays/rosh-hashanah/", "/holidays/sukkot/", "/holidays/hanukkah/", "/holidays/tu-bishvat/", "/holidays/purim/", "/occasions/birthday/", "/occasions/just-because/"]}, {"n": 225, "title": "Beloved Community Gift Basket", "url": "/gift-baskets/225-beloved-community-gift-basket/", "photo": "225-beloved-community-gift-basket.jpg", "pages": ["/occasions/winter/", "/holidays/martin-luther-king-jr-day/"]}, {"n": 226, "title": "Presidential Cherry & Chocolate Gift Basket", "url": "/gift-baskets/226-presidential-cherry-and-chocolate-gift-basket/", "photo": "226-presidential-cherry-and-chocolate-gift-basket.jpg", "pages": ["/occasions/winter/", "/holidays/presidents-day/"]}, {"n": 227, "title": "Lucky Shamrock Gift Basket", "url": "/gift-baskets/227-lucky-shamrock-gift-basket/", "photo": "227-lucky-shamrock-gift-basket.jpg", "pages": ["/occasions/spring/", "/holidays/st-patricks-day/"]}, {"n": 228, "title": "Juneteenth Celebration Gift Basket", "url": "/gift-baskets/228-juneteenth-celebration-gift-basket/", "photo": "228-juneteenth-celebration-gift-basket.jpg", "pages": ["/occasions/summer/", "/holidays/juneteenth/"]}, {"n": 229, "title": "Explorer's Coastal Gift Basket", "url": "/gift-baskets/229-explorers-coastal-gift-basket/", "photo": "229-explorers-coastal-gift-basket.jpg", "pages": ["/occasions/fall/", "/holidays/columbus-day/"]}, {"n": 230, "title": "Veterans Appreciation Gift Basket", "url": "/gift-baskets/230-veterans-appreciation-gift-basket/", "photo": "230-veterans-appreciation-gift-basket.jpg", "pages": ["/occasions/fall/", "/holidays/memorial-day/", "/holidays/independence-day/", "/holidays/veterans-day/"]}, {"n": 231, "title": "Bags and Baskets", "url": "/gift-baskets/231-bags-and-baskets/", "photo": "231-bags-and-baskets.jpg", "pages": ["/holidays/rosh-hashanah/", "/holidays/sukkot/", "/holidays/hanukkah/", "/holidays/tu-bishvat/", "/holidays/purim/", "/occasions/just-because/", "/occasions/corporate-gifting/"]}, {"n": 232, "title": "Rustic Favorite", "url": "/gift-baskets/232-rustic-favorite/", "photo": "232-rustic-favorite.jpg", "pages": ["/holidays/christmas/", "/occasions/just-because/"]}], "staticPages": ["/", "/holidays/", "/occasions/", "/all-gift-baskets/", "/business-for-sale/", "/corporate-gifting/", "/contact/"]};
const KV_KEY = 'settings';
const COOKIE = 'rmb_owner';
const SESSION_SECONDS = 12 * 60 * 60;
const EMAIL = 'rockymountainbaskets@gmail.com';
const CACHE_MS = 15000;

const BASKET_BY_N = new Map(CATALOG.baskets.map((b) => [b.n, b]));
const BASKET_BY_URL = new Map(CATALOG.baskets.map((b) => [b.url, b]));
const PAGE_BY_PATH = new Map(CATALOG.pages.map((p) => [p.path, p]));

let settingsCache = { at: 0, value: null };

function defaultSettings() {
  return { hiddenBaskets: [], hiddenPages: [], showEmail: false };
}

function normalizeSettings(raw) {
  const s = defaultSettings();
  if (!raw || typeof raw !== 'object') return s;
  if (Array.isArray(raw.hiddenBaskets)) {
    s.hiddenBaskets = [...new Set(raw.hiddenBaskets.map(Number).filter((n) => BASKET_BY_N.has(n)))].sort((a, b) => a - b);
  }
  if (Array.isArray(raw.hiddenPages)) {
    s.hiddenPages = [...new Set(raw.hiddenPages.filter((p) => typeof p === 'string' && PAGE_BY_PATH.has(p)))];
  }
  s.showEmail = raw.showEmail === true;
  return s;
}

async function loadSettings(env) {
  if (!env.SETTINGS) return defaultSettings();
  const now = Date.now();
  if (settingsCache.value && now - settingsCache.at < CACHE_MS) return settingsCache.value;
  let value = defaultSettings();
  try {
    value = normalizeSettings(await env.SETTINGS.get(KV_KEY, 'json'));
  } catch (err) {
    console.log('Could not read settings: ' + err);
  }
  settingsCache = { at: now, value };
  return value;
}

// Works out what is visible from the saved settings.
function visibility(settings) {
  const hiddenBaskets = new Set(settings.hiddenBaskets);
  const hiddenPages = new Set(settings.hiddenPages);
  const visibleMembers = new Map();
  const unlisted = new Set(hiddenPages);
  for (const p of CATALOG.pages) {
    const members = p.baskets.filter((n) => !hiddenBaskets.has(n));
    visibleMembers.set(p.path, members);
    if (members.length === 0) unlisted.add(p.path);
  }
  const active = hiddenBaskets.size > 0 || hiddenPages.size > 0 || settings.showEmail;
  return { hiddenBaskets, hiddenPages, unlisted, visibleMembers, showEmail: settings.showEmail, active };
}

function withSlash(path) {
  if (path.endsWith('/')) return path;
  const last = path.split('/').pop();
  return last.includes('.') ? path : path + '/';
}

function escapeHtml(s) {
  return String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
}

function emailHtml() {
  return '<a href="mailto:' + EMAIL + '">' + EMAIL + '</a>';
}

function rewrite(response, vis, path) {
  const page = PAGE_BY_PATH.get(path);
  const rw = new HTMLRewriter()
    .on('[data-basket]', {
      element(el) {
        if (vis.hiddenBaskets.has(Number(el.getAttribute('data-basket')))) el.remove();
      },
    })
    .on('[data-page]', {
      element(el) {
        if (vis.unlisted.has(el.getAttribute('data-page'))) el.remove();
      },
    })
    .on('img[data-tile]', {
      element(el) {
        const path = el.getAttribute('data-tile');
        const page = PAGE_BY_PATH.get(path);
        if (!page || !vis.hiddenBaskets.has(page.cover)) return;
        const members = vis.visibleMembers.get(path) || [];
        const first = BASKET_BY_N.get(members[0]);
        if (first) el.setAttribute('src', '/photos/400/' + first.photo);
      },
    })
    .on('[data-email-slot]', {
      element(el) {
        if (vis.showEmail) {
          el.setInnerContent((el.getAttribute('data-email-label') ?? 'Email ') + emailHtml(), { html: true });
          el.removeAttribute('hidden');
        }
      },
    })
    .on('[data-email-line]', {
      element(el) {
        if (vis.showEmail) el.removeAttribute('hidden');
      },
    });
  if (page) {
    const members = vis.visibleMembers.get(page.path) || [];
    rw.on('[data-count]', {
      element(el) {
        if (members.length === 0) el.remove();
        else el.setInnerContent(members.length + (members.length === 1 ? ' gift basket' : ' gift baskets'));
      },
    })
      .on('[data-empty]', {
        element(el) {
          if (members.length === 0) el.removeAttribute('hidden');
        },
      })
      .on('script[data-itemlist]', {
        element(el) {
          const list = {
            '@context': 'https://schema.org', '@type': 'ItemList', name: page.name + ' gift baskets',
            numberOfItems: members.length,
            itemListElement: members.map((n, i) => {
              const b = BASKET_BY_N.get(n);
              return { '@type': 'ListItem', position: i + 1, url: CATALOG.siteUrl + b.url, name: b.title };
            }),
          };
          el.setInnerContent(JSON.stringify(list).replace(/<\//g, '<\\/'), { html: true });
        },
      })
      .on('head', {
        element(el) {
          if (members.length === 0) el.append('<meta name="robots" content="noindex">', { html: true });
        },
      });
  }
  return rw.transform(response);
}

function sitemap(vis) {
  const urls = [...CATALOG.staticPages];
  for (const p of CATALOG.pages) if (!vis.unlisted.has(p.path)) urls.push(p.path);
  for (const b of CATALOG.baskets) if (!vis.hiddenBaskets.has(b.n)) urls.push(b.url);
  const body = ['<?xml version="1.0" encoding="UTF-8"?>', '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">']
    .concat(urls.map((u) => '<url><loc>' + CATALOG.siteUrl + u + '</loc><lastmod>' + CATALOG.today + '</lastmod></url>'))
    .concat(['</urlset>', '']).join('\n');
  return new Response(body, { headers: { 'Content-Type': 'application/xml; charset=utf-8', 'Cache-Control': 'public, max-age=300' } });
}

async function notFound(env, request, vis) {
  const res = await env.ASSETS.fetch(new Request(new URL('/__not-found__/', request.url), { method: 'GET' }));
  const out = new Response(res.body, { status: 404, headers: { 'Content-Type': 'text/html; charset=utf-8', 'Cache-Control': 'no-store' } });
  return vis.active ? rewrite(out, vis, '') : out;
}

// ---------- owner sign-in ----------

const enc = new TextEncoder();

async function hmacHex(secret, message) {
  const key = await crypto.subtle.importKey('raw', enc.encode(secret), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign']);
  const sig = await crypto.subtle.sign('HMAC', key, enc.encode(message));
  return [...new Uint8Array(sig)].map((x) => x.toString(16).padStart(2, '0')).join('');
}

function sameText(a, b) {
  if (typeof a !== 'string' || typeof b !== 'string') return false;
  let diff = a.length ^ b.length;
  const len = Math.max(a.length, b.length);
  for (let i = 0; i < len; i++) diff |= (a.charCodeAt(i) || 0) ^ (b.charCodeAt(i) || 0);
  return diff === 0;
}

function readCookie(request, name) {
  const header = request.headers.get('Cookie') || '';
  for (const part of header.split(';')) {
    const [k, ...v] = part.trim().split('=');
    if (k === name) return v.join('=');
  }
  return '';
}

async function makeToken(env) {
  const exp = Math.floor(Date.now() / 1000) + SESSION_SECONDS;
  return exp + '.' + (await hmacHex(env.OWNER_PASSWORD, 'owner:' + exp));
}

async function isOwner(request, env) {
  if (!env.OWNER_PASSWORD) return false;
  const token = readCookie(request, COOKIE);
  const [exp, sig] = token.split('.');
  if (!exp || !sig || Number(exp) < Date.now() / 1000) return false;
  return sameText(sig, await hmacHex(env.OWNER_PASSWORD, 'owner:' + exp));
}

function sameOrigin(request) {
  const origin = request.headers.get('Origin');
  return origin !== null && origin === new URL(request.url).origin;
}

const OWNER_HEADERS = {
  'Content-Type': 'text/html; charset=utf-8',
  'Cache-Control': 'no-store',
  'X-Robots-Tag': 'noindex, nofollow',
  'X-Frame-Options': 'DENY',
  'Referrer-Policy': 'same-origin',
};

function ownerShell(title, body) {
  return '<!DOCTYPE html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">' +
    '<meta name="robots" content="noindex, nofollow"><title>' + escapeHtml(title) + '</title>' +
    '<link rel="stylesheet" href="/assets/site.css"><style>' + OWNER_CSS + '</style></head><body><main class="wrap owner">' +
    '<p><img src="/assets/logo.gif" width="388" height="85" alt="' + escapeHtml(CATALOG.brand) + '"></p>' + body + '</main></body></html>';
}

const OWNER_CSS = '.owner{padding:20px 18px 60px}.owner form.login{max-width:360px}.owner label{display:block;font-weight:700;margin:12px 0 4px}' +
  '.owner input[type=password],.owner input[type=search]{width:100%;padding:9px;font-size:16px;border:1px solid #bbb;border-radius:6px}' +
  '.owner .bar{position:sticky;top:0;background:#fff;z-index:2;padding:10px 0;border-bottom:2px solid var(--sand);display:flex;gap:12px;flex-wrap:wrap;align-items:center}' +
  '.owner .note{background:var(--cream);border:1px solid var(--line);border-radius:6px;padding:10px 14px}' +
  '.owner .warn{background:#fff3d6;border:1px solid #e0b44c;border-radius:6px;padding:10px 14px}' +
  '.owner .rows{list-style:none;padding:0;margin:10px 0;display:grid;grid-template-columns:repeat(auto-fill,minmax(260px,1fr));gap:8px}' +
  '.owner .rows li{display:flex;align-items:center;gap:10px;border:1px solid var(--line);border-radius:6px;padding:6px 8px;background:#fff}' +
  '.owner .rows li.off{background:#f1f1f1;color:#777}.owner .rows img{width:48px;height:48px;border-radius:4px}' +
  '.owner .rows input{width:20px;height:20px;flex:none}.owner .rows label{margin:0;font-weight:400;display:flex;gap:10px;align-items:center;cursor:pointer;width:100%}' +
  '.owner .status{font-weight:700}.owner button{font:inherit;cursor:pointer}.owner .linkbtn{background:none;border:0;color:var(--purple);text-decoration:underline;padding:0}';

function loginPage(message) {
  return ownerShell('Owner sign-in', '<h1>Owner sign-in</h1>' + (message ? '<p class="warn">' + escapeHtml(message) + '</p>' : '') +
    '<form class="login" method="post" action="/owner/login"><label for="pw">Password</label>' +
    '<input id="pw" name="password" type="password" autocomplete="current-password" required>' +
    '<p><button class="btn" type="submit">Sign in</button></p></form>');
}

function setupPage() {
  return ownerShell('Owner setup', '<h1>Owner screen not set up yet</h1><p class="note">In Cloudflare, open this website\'s project, then Settings, ' +
    'Variables and Secrets. Add a secret named OWNER_PASSWORD with the password you choose, then deploy the website again.</p>');
}

function dashboard(settings, hasStore) {
  const data = JSON.stringify({ settings, pages: CATALOG.pages, baskets: CATALOG.baskets }).replace(/</g, '\\u003c');
  return ownerShell('Owner screen', '<h1>Show and hide baskets</h1>' +
    (hasStore ? '' : '<p class="warn">Storage is not connected, so changes cannot be saved yet. In Cloudflare, add a KV namespace binding named SETTINGS to this project, then deploy again.</p>') +
    '<p class="note">Untick a holiday to hide its whole page when the holiday ends for the year. Untick a basket to hide that basket everywhere. Tick it again to bring it back. Nothing is deleted. Changes show on the website within a minute of saving.</p>' +
    '<div class="bar"><button class="btn" type="button" id="save">Save changes</button><span class="status" id="status" role="status"></span>' +
    '<form method="post" action="/owner/logout" style="margin-left:auto"><button class="linkbtn" type="submit">Sign out</button></form></div>' +
    '<h2>Email address</h2><ul class="rows"><li id="email-row"><label><input type="checkbox" id="show-email"> Show ' + EMAIL + ' on the website</label></li></ul>' +
    '<h2>Holidays and collections</h2><div id="pages"></div>' +
    '<h2>Baskets</h2><label for="filter">Find a basket by name or number</label><input type="search" id="filter">' +
    '<p><button class="linkbtn" type="button" id="all-on">Show every basket</button></p><ul class="rows" id="baskets"></ul>' +
    '<script id="owner-data" type="application/json">' + data + '</script><script>' + OWNER_JS + '</script>');
}

const OWNER_JS = `
(function () {
  var data = JSON.parse(document.getElementById('owner-data').textContent);
  var hiddenBaskets = new Set(data.settings.hiddenBaskets);
  var hiddenPages = new Set(data.settings.hiddenPages);
  var showEmail = data.settings.showEmail === true;
  var dirty = false;
  var statusEl = document.getElementById('status');

  function setStatus(text) { statusEl.textContent = text; }
  function markDirty() { dirty = true; setStatus('Unsaved changes'); }

  function row(checked, labelHtml, onChange) {
    var li = document.createElement('li');
    var label = document.createElement('label');
    var box = document.createElement('input');
    box.type = 'checkbox';
    box.checked = checked;
    li.className = checked ? '' : 'off';
    box.addEventListener('change', function () {
      li.className = box.checked ? '' : 'off';
      onChange(box.checked);
      markDirty();
    });
    label.appendChild(box);
    var span = document.createElement('span');
    span.innerHTML = labelHtml;
    label.appendChild(span);
    li.appendChild(label);
    return li;
  }

  function esc(s) {
    return String(s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }

  function renderPages() {
    var box = document.getElementById('pages');
    box.textContent = '';
    var sections = [];
    data.pages.forEach(function (p) { if (sections.indexOf(p.section) < 0) sections.push(p.section); });
    sections.forEach(function (sec) {
      var h = document.createElement('h3');
      h.textContent = sec;
      box.appendChild(h);
      var ul = document.createElement('ul');
      ul.className = 'rows';
      data.pages.filter(function (p) { return p.section === sec; }).forEach(function (p) {
        ul.appendChild(row(!hiddenPages.has(p.path), esc(p.name) + ' (' + p.baskets.length + ')', function (on) {
          if (on) hiddenPages.delete(p.path); else hiddenPages.add(p.path);
        }));
      });
      box.appendChild(ul);
    });
  }

  function renderBaskets() {
    var ul = document.getElementById('baskets');
    var q = document.getElementById('filter').value.trim().toLowerCase();
    ul.textContent = '';
    data.baskets.forEach(function (b) {
      if (q && b.title.toLowerCase().indexOf(q) < 0 && String(b.n) !== q) return;
      ul.appendChild(row(!hiddenBaskets.has(b.n),
        '<img src="/photos/400/' + esc(b.photo) + '" alt="" loading="lazy"> ' + b.n + '. ' + esc(b.title),
        function (on) { if (on) hiddenBaskets.delete(b.n); else hiddenBaskets.add(b.n); }));
    });
  }

  function save() {
    setStatus('Saving...');
    fetch('/owner/save', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      credentials: 'same-origin',
      body: JSON.stringify({
        hiddenBaskets: Array.from(hiddenBaskets),
        hiddenPages: Array.from(hiddenPages),
        showEmail: showEmail
      })
    }).then(function (r) {
      return r.json().then(function (j) { return { ok: r.ok, body: j }; });
    }).then(function (res) {
      if (res.ok) { dirty = false; setStatus('Saved'); }
      else setStatus(res.body.error || 'Not saved');
    }).catch(function () { setStatus('Not saved. Check the connection and try again.'); });
  }

  var emailBox = document.getElementById('show-email');
  emailBox.checked = showEmail;
  emailBox.addEventListener('change', function () { showEmail = emailBox.checked; markDirty(); });
  document.getElementById('save').addEventListener('click', save);
  document.getElementById('filter').addEventListener('input', renderBaskets);
  document.getElementById('all-on').addEventListener('click', function () {
    hiddenBaskets.clear();
    renderBaskets();
    markDirty();
  });
  window.addEventListener('beforeunload', function (e) { if (dirty) { e.preventDefault(); e.returnValue = ''; } });
  renderPages();
  renderBaskets();
})();
`;

async function handleOwner(request, env, path) {
  if (!env.OWNER_PASSWORD) return new Response(setupPage(), { status: 503, headers: OWNER_HEADERS });

  if (path === '/owner/login' && request.method === 'POST') {
    if (!sameOrigin(request)) return new Response(loginPage('Sign-in refused. Open the owner page directly and try again.'), { status: 403, headers: OWNER_HEADERS });
    const form = await request.formData();
    const ok = sameText(String(form.get('password') || ''), env.OWNER_PASSWORD);
    if (!ok) {
      await new Promise((r) => setTimeout(r, 900));
      return new Response(loginPage('That password is not correct.'), { status: 401, headers: OWNER_HEADERS });
    }
    const cookie = COOKIE + '=' + (await makeToken(env)) + '; Path=/owner; Max-Age=' + SESSION_SECONDS + '; HttpOnly; Secure; SameSite=Strict';
    return new Response(null, { status: 303, headers: { Location: '/owner/', 'Set-Cookie': cookie, 'Cache-Control': 'no-store' } });
  }

  if (path === '/owner/logout' && request.method === 'POST') {
    const cookie = COOKIE + '=; Path=/owner; Max-Age=0; HttpOnly; Secure; SameSite=Strict';
    return new Response(null, { status: 303, headers: { Location: '/owner/', 'Set-Cookie': cookie, 'Cache-Control': 'no-store' } });
  }

  const owner = await isOwner(request, env);

  if (path === '/owner/save') {
    const json = { 'Content-Type': 'application/json', 'Cache-Control': 'no-store', 'X-Robots-Tag': 'noindex' };
    if (request.method !== 'POST') return new Response(JSON.stringify({ error: 'Use POST.' }), { status: 405, headers: json });
    if (!owner) return new Response(JSON.stringify({ error: 'Signed out. Sign in again, then save.' }), { status: 401, headers: json });
    if (!sameOrigin(request)) return new Response(JSON.stringify({ error: 'Request refused.' }), { status: 403, headers: json });
    if (!env.SETTINGS) return new Response(JSON.stringify({ error: 'Storage is not connected in Cloudflare.' }), { status: 503, headers: json });
    let body;
    try { body = await request.json(); } catch (err) {
      return new Response(JSON.stringify({ error: 'The changes could not be read.' }), { status: 400, headers: json });
    }
    const settings = normalizeSettings(body);
    await env.SETTINGS.put(KV_KEY, JSON.stringify(settings));
    settingsCache = { at: Date.now(), value: settings };
    return new Response(JSON.stringify({ ok: true, settings }), { headers: json });
  }

  if (path === '/owner/' && request.method === 'GET') {
    if (!owner) return new Response(loginPage(''), { headers: OWNER_HEADERS });
    const settings = await loadSettings(env);
    return new Response(dashboard(settings, Boolean(env.SETTINGS)), { headers: OWNER_HEADERS });
  }

  return new Response(null, { status: 303, headers: { Location: '/owner/', 'Cache-Control': 'no-store' } });
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    const path = url.pathname;
    try {
      if (path === '/owner' || path.startsWith('/owner/')) {
        return await handleOwner(request, env, path === '/owner' ? '/owner/' : path);
      }
      const vis = visibility(await loadSettings(env));
      if (path === '/sitemap.xml') return sitemap(vis);
      const slashed = withSlash(path);
      const basket = BASKET_BY_URL.get(slashed);
      if (basket && vis.hiddenBaskets.has(basket.n)) return await notFound(env, request, vis);
      if (vis.hiddenPages.has(slashed)) return await notFound(env, request, vis);
      const res = await env.ASSETS.fetch(request);
      const type = res.headers.get('Content-Type') || '';
      if (!vis.active || !type.includes('text/html')) return res;
      const out = rewrite(res, vis, slashed);
      const headers = new Headers(out.headers);
      headers.set('Cache-Control', 'public, max-age=60');
      return new Response(out.body, { status: out.status, headers });
    } catch (err) {
      console.log('Worker error: ' + (err && err.stack ? err.stack : err));
      return env.ASSETS.fetch(request);
    }
  },
};
