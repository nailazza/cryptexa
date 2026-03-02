const alphabet = "ABCDEFGHIJKLMNOPQRSTUVWXYZ";

/* ================= UTIL ================= */

function cleanText(text){
    return text.toUpperCase().replace(/[^A-Z]/g, '');
}

function modInverse(a, m){
    a = ((a % m) + m) % m;
    for(let x = 1; x < m; x++){
        if((a * x) % m === 1) return x;
    }
    return null;
}

/* ================= VIGENERE ================= */

function vigenere(text, key, mode){
    text = cleanText(text);
    key = cleanText(key);
    if(key.length === 0) return "Key tidak boleh kosong!";

    let result = "";

    for(let i = 0; i < text.length; i++){
        let t = alphabet.indexOf(text[i]);
        let k = alphabet.indexOf(key[i % key.length]);

        let val = (mode === "enc")
            ? (t + k) % 26
            : (t - k + 26) % 26;

        result += alphabet[val];
    }

    return result;
}

/* ================= AFFINE ================= */

function affine(text, key, mode){
    text = cleanText(text);
    let parts = key.split(',');

    if(parts.length !== 2) return "Format key harus a,b (contoh: 5,8)";

    let a = parseInt(parts[0]);
    let b = parseInt(parts[1]);

    let a_inv = modInverse(a, 26);
    if(a_inv === null) return "Nilai a tidak memiliki invers modulo 26!";

    let result = "";

    for(let char of text){
        let x = alphabet.indexOf(char);
        let val = (mode === "enc")
            ? (a * x + b) % 26
            : (a_inv * (x - b + 26)) % 26;

        result += alphabet[val];
    }

    return result;
}

/* ================= PLAYFAIR ================= */

function generateMatrix(key){
    key = cleanText(key).replace(/J/g, "I");
    let matrix = "";

    for(let c of key){
        if(!matrix.includes(c)) matrix += c;
    }

    for(let c of alphabet){
        if(!matrix.includes(c) && c !== "J") matrix += c;
    }

    let grid = [];
    for(let i = 0; i < 25; i += 5){
        grid.push(matrix.slice(i, i + 5));
    }

    return grid;
}

function playfair(text, key, mode){
    key = cleanText(key);
    if(key.length === 0) return "Key tidak boleh kosong!";

    let grid = generateMatrix(key);
    text = cleanText(text).replace(/J/g, "I");

    let pairs = [];

    for(let i = 0; i < text.length; i += 2){
        let a = text[i];
        let b = text[i+1] || 'X';

        if(a === b){
            b = 'X';
            i--;
        }

        pairs.push([a,b]);
    }

    let result = "";

    for(let [a,b] of pairs){
        let r1,c1,r2,c2;

        for(let i = 0; i < 5; i++){
            if(grid[i].includes(a)){
                r1 = i;
                c1 = grid[i].indexOf(a);
            }
            if(grid[i].includes(b)){
                r2 = i;
                c2 = grid[i].indexOf(b);
            }
        }

        if(r1 === r2){
            result += grid[r1][(c1 + (mode === "enc" ? 1 : 4)) % 5];
            result += grid[r2][(c2 + (mode === "enc" ? 1 : 4)) % 5];
        }
        else if(c1 === c2){
            result += grid[(r1 + (mode === "enc" ? 1 : 4)) % 5][c1];
            result += grid[(r2 + (mode === "enc" ? 1 : 4)) % 5][c2];
        }
        else{
            result += grid[r1][c2];
            result += grid[r2][c1];
        }
    }

    return result;
}

/* ================= HILL 2x2 ================= */

function hill(text, key, mode){
    text = cleanText(text);

    while(text.length % 2 !== 0){
        text += 'X';
    }

    let k = key.split(',').map(Number);
    if(k.length !== 4) return "Key harus 4 angka (contoh: 3,3,2,5)";

    let matrix = [[k[0],k[1]],[k[2],k[3]]];

    let det = (matrix[0][0]*matrix[1][1] - matrix[0][1]*matrix[1][0]) % 26;
    if(det < 0) det += 26;

    let det_inv = modInverse(det, 26);
    if(det_inv === null) return "Matrix tidak memiliki invers modulo 26!";

    let inv = [
        [(matrix[1][1]*det_inv)%26, (-matrix[0][1]*det_inv+26)%26],
        [(-matrix[1][0]*det_inv+26)%26, (matrix[0][0]*det_inv)%26]
    ];

    let result = "";

    for(let i = 0; i < text.length; i += 2){
        let vec = [
            alphabet.indexOf(text[i]),
            alphabet.indexOf(text[i+1])
        ];

        let m = (mode === "enc") ? matrix : inv;

        let r0 = (m[0][0]*vec[0] + m[0][1]*vec[1]) % 26;
        let r1 = (m[1][0]*vec[0] + m[1][1]*vec[1]) % 26;

        result += alphabet[r0] + alphabet[r1];
    }

    return result;
}

/* ================= ENIGMA REALISTIC SIMPLE ================= */
/* 1 Rotor + Reflector, Simetris */

function enigma(text, key){
    text = cleanText(text);

    // Rotor I asli
    const rotor = "EKMFLGDQVZNTOWYHXUSPAIBRCJ";
    const reflector = "YRUHQSLDPXNGOKMIEBFZCWVJAT";

    // Jika tidak ada key → default A
    let position = 0;

    if(key && key.length > 0){
        key = cleanText(key);
        position = alphabet.indexOf(key[0]);
        if(position < 0) position = 0;
    }

    let result = "";

    for(let i = 0; i < text.length; i++){

        // Rotor step (berputar tiap huruf)
        let shift = (position + i) % 26;

        let inputIndex = alphabet.indexOf(text[i]);

        // Forward rotor
        let steppedIndex = (inputIndex + shift) % 26;
        let rotorChar = rotor[steppedIndex];
        let rotorIndex = alphabet.indexOf(rotorChar);

        // Reflector
        let reflectChar = reflector[rotorIndex];
        let reflectIndex = alphabet.indexOf(reflectChar);

        // Backward rotor
        let reverseIndex = rotor.indexOf(alphabet[reflectIndex]);
        let finalIndex = (reverseIndex - shift + 26) % 26;

        result += alphabet[finalIndex];
    }

    return result;
}

/* ================= DISPLAY ================= */

function displayResult(mode, output){
    const alg = document.getElementById("algorithm");

    document.getElementById("resultAlgorithm").innerText =
        alg.options[alg.selectedIndex].text;

    document.getElementById("resultMode").innerText = mode;
    document.getElementById("resultInput").innerText =
        document.getElementById("text").value;

    document.getElementById("resultKey").innerText =
        document.getElementById("key").value || "(default A)";

    document.getElementById("resultOutput").innerText = output;
}

/* ================= MAIN ================= */

function encrypt(){
    let alg = document.getElementById("algorithm").value;
    let text = document.getElementById("text").value;
    let key = document.getElementById("key").value;
    let res = "";

    if(alg === "vigenere") res = vigenere(text,key,"enc");
    else if(alg === "affine") res = affine(text,key,"enc");
    else if(alg === "playfair") res = playfair(text,key,"enc");
    else if(alg === "hill") res = hill(text,key,"enc");
    else if(alg === "enigma") res = enigma(text,key);

    displayResult("Encrypt", res);
}

function decrypt(){
    let alg = document.getElementById("algorithm").value;
    let text = document.getElementById("text").value;
    let key = document.getElementById("key").value;
    let res = "";

    if(alg === "vigenere") res = vigenere(text,key,"dec");
    else if(alg === "affine") res = affine(text,key,"dec");
    else if(alg === "playfair") res = playfair(text,key,"dec");
    else if(alg === "hill") res = hill(text,key,"dec");
    else if(alg === "enigma") res = enigma(text,key);

    displayResult("Decrypt", res);
}