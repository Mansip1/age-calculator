// Precise Age Calculator Script

document.addEventListener('DOMContentLoaded', () => {
    const birthDateInput = document.getElementById('birth-date');
    const errorMessage = document.getElementById('error-message');
    
    // Result elements
    const yearsDisplay = document.getElementById('result-years');
    const monthsDisplay = document.getElementById('result-months');
    const daysDisplay = document.getElementById('result-days');
    
    // Countdown elements
    const nextBirthdayContainer = document.getElementById('next-birthday-container');
    const countdownText = document.getElementById('countdown-text');
    
    // Set max date in date picker to today to prevent selection of future dates easily
    const todayLocal = new Date();
    const yyyy = todayLocal.getFullYear();
    const mm = String(todayLocal.getMonth() + 1).padStart(2, '0');
    const dd = String(todayLocal.getDate()).padStart(2, '0');
    birthDateInput.max = `${yyyy}-${mm}-${dd}`;

    // Track previous values for smooth animation transitions
    let previousValues = { years: 0, months: 0, days: 0 };

    // Event listener for date input change
    birthDateInput.addEventListener('input', calculateAge);
    birthDateInput.addEventListener('change', calculateAge);

    function getDaysInMonth(year, month) {
        // month is 0-indexed (e.g. 0 = January)
        return new Date(year, month + 1, 0).getDate();
    }

    function isLeapYear(year) {
        return (year % 4 === 0 && (year % 100 !== 0 || year % 400 === 0));
    }

    function calculateDiff(d1, d2) {
        let birthYear = d1.getFullYear();
        let birthMonth = d1.getMonth();
        let birthDay = d1.getDate();

        let todayYear = d2.getFullYear();
        let todayMonth = d2.getMonth();
        let todayDay = d2.getDate();

        // Adjust for February 29 birthdays in non-leap years
        if (birthMonth === 1 && birthDay === 29) {
            if (!isLeapYear(todayYear)) {
                birthDay = 28;
            }
        }

        // Adjust for month-end mismatch (e.g. DOB Jan 31, Today Feb 28)
        const daysInTodayMonth = getDaysInMonth(todayYear, todayMonth);
        let adjustedBirthDay = Math.min(birthDay, daysInTodayMonth);

        let years = todayYear - birthYear;
        let months = todayMonth - birthMonth;
        let days = todayDay - adjustedBirthDay;

        if (days < 0) {
            const prevMonth = todayMonth === 0 ? 11 : todayMonth - 1;
            const prevYear = todayMonth === 0 ? todayYear - 1 : todayYear;
            const daysInPrevMonth = getDaysInMonth(prevYear, prevMonth);
            
            const adjustedBirthDayPrev = Math.min(birthDay, daysInPrevMonth);
            days = todayDay - adjustedBirthDayPrev + daysInPrevMonth;
            
            months--;
        }

        if (months < 0) {
            months += 12;
            years--;
        }

        return { years, months, days };
    }

    function calculateAge() {
        const dateValue = birthDateInput.value;
        if (!dateValue) {
            resetResults();
            return;
        }

        // Parse date values locally to avoid timezone shifting
        const dateParts = dateValue.split('-');
        const birthYear = parseInt(dateParts[0], 10);
        const birthMonth = parseInt(dateParts[1], 10) - 1; // 0-indexed
        const birthDay = parseInt(dateParts[2], 10);

        const birthDate = new Date(birthYear, birthMonth, birthDay);
        birthDate.setHours(0, 0, 0, 0);

        const today = new Date();
        today.setHours(0, 0, 0, 0);

        // Validation: Date in the future
        if (birthDate > today) {
            errorMessage.classList.remove('hide');
            resetResults();
            return;
        } else {
            errorMessage.classList.add('hide');
        }

        // Calculate Age
        const age = calculateDiff(birthDate, today);

        // Calculate Next Birthday Countdown
        calculateNextBirthday(birthDate, today);

        // Animate the result displays
        animateValue(yearsDisplay, previousValues.years, age.years, 800);
        animateValue(monthsDisplay, previousValues.months, age.months, 800);
        animateValue(daysDisplay, previousValues.days, age.days, 800);

        // Save current values as previous for the next update
        previousValues = { ...age };
    }

    function calculateNextBirthday(birthDate, today) {
        let bMonth = birthDate.getMonth();
        let bDay = birthDate.getDate();
        
        let targetYear = today.getFullYear();
        if (bMonth === 1 && bDay === 29 && !isLeapYear(targetYear)) {
            bDay = 28;
        }
        
        let nextBirthday = new Date(targetYear, bMonth, bDay);
        nextBirthday.setHours(0, 0, 0, 0);

        // If birthday has already passed this year, set next birthday to next year
        if (nextBirthday < today) {
            targetYear = today.getFullYear() + 1;
            let nextDay = birthDate.getDate();
            if (bMonth === 1 && nextDay === 29 && !isLeapYear(targetYear)) {
                nextDay = 28;
            }
            nextBirthday = new Date(targetYear, bMonth, nextDay);
            nextBirthday.setHours(0, 0, 0, 0);
        }

        nextBirthdayContainer.classList.remove('hide');

        // Check if today is the birthday (checking adjusted birthday)
        if (today.getMonth() === nextBirthday.getMonth() && today.getDate() === nextBirthday.getDate()) {
            countdownText.innerHTML = "🎉 <strong>Happy Birthday!</strong> Wishing you a fantastic day ahead!";
            return;
        }

        // Calculate difference to next birthday
        const timeDiff = calculateDiff(today, nextBirthday);
        
        let countdownMessage = "Your next birthday is in ";
        const parts = [];
        
        if (timeDiff.months > 0) {
            parts.push(`<strong>${timeDiff.months}</strong> ${timeDiff.months === 1 ? 'month' : 'months'}`);
        }
        if (timeDiff.days > 0) {
            parts.push(`<strong>${timeDiff.days}</strong> ${timeDiff.days === 1 ? 'day' : 'days'}`);
        }

        countdownMessage += parts.join(' and ') + "!";
        countdownText.innerHTML = countdownMessage;
    }

    function animateValue(element, start, end, duration) {
        if (start === end) {
            element.textContent = end;
            return;
        }
        
        let startTimestamp = null;
        const step = (timestamp) => {
            if (!startTimestamp) startTimestamp = timestamp;
            const progress = Math.min((timestamp - startTimestamp) / duration, 1);
            // Ease out quad formula for smooth stopping
            const easeProgress = progress * (2 - progress);
            const currentValue = Math.floor(easeProgress * (end - start) + start);
            
            element.textContent = currentValue;
            
            if (progress < 1) {
                window.requestAnimationFrame(step);
            } else {
                element.textContent = end;
            }
        };
        window.requestAnimationFrame(step);
    }

    function resetResults() {
        yearsDisplay.textContent = '--';
        monthsDisplay.textContent = '--';
        daysDisplay.textContent = '--';
        nextBirthdayContainer.classList.add('hide');
        previousValues = { years: 0, months: 0, days: 0 };
    }
});
