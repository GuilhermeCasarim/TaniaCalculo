// biblioteca pra pegar o input de forma simples no terminal
const prompt = require('prompt-sync')();

// passo 1: converte pro padrao IEEE754
function floatParaIEEE754(numero) {
    if (numero === 0) return { sinal: "0", expoente: "00000000", mantissa: "0".repeat(23) };

    // verifica sinal (que no padrao estudado é 1 bit)
    const sinal = numero < 0 ? "1" : "0";
    let numAbs = Math.abs(numero);

    //decimal para binário(inteiro e fracaao)
    let parteInteira = Math.floor(numAbs);
    let binInteiro = parteInteira.toString(2);

    // 3. parte fracionaria paraa binario
    let parteFracionaria = numAbs - parteInteira;
    let binFracionario = "";
    let limite = 50; // evitar loop caso haja dizima
    
    while (parteFracionaria > 0 && binFracionario.length < limite) {
        parteFracionaria *= 2;
        let bit = Math.floor(parteFracionaria);
        binFracionario += bit.toString();
        parteFracionaria -= bit;
    }

    // normalização -> mantissa e expoente real
    let expoenteReal = 0;
    let mantissaBruta = "";

    if (parteInteira > 0) {
        expoenteReal = binInteiro.length - 1;
        mantissaBruta = binInteiro.substring(1) + binFracionario; // tira o bit oculto '1' para pegar apenas a mantissa
    } else {
        let primeiroUm = binFracionario.indexOf('1');
        expoenteReal = -(primeiroUm + 1);
        mantissaBruta = binFracionario.substring(primeiroUm + 1);
    }

    // calculo com bias e expoente real (8bits)
    let expoenteBias = expoenteReal + 127;
    let binExpoente = expoenteBias.toString(2).padStart(8, '0');

    // mantssa para 23 bits, alem do possivel arredondamento caso precise
    let mantissa = mantissaBruta.substring(0, 23).padEnd(23, '0');

    return { sinal, expoente: binExpoente, mantissa, expoenteReal };
}

// operacao simples/subtracao/adicao
function somarIEEE754(num1, num2) {
    const ieee1 = floatParaIEEE754(num1);
    const ieee2 = floatParaIEEE754(num2);

    // volta a mantissa com o '1' q foi tirado
    let m1ComOculto = "1" + ieee1.mantissa;
    let m2ComOculto = "1" + ieee2.mantissa;

    let exp1 = ieee1.expoenteReal;
    let exp2 = ieee2.expoenteReal;

    // organiza os expoentes de acordo com o maior
    if (exp1 > exp2) {
        let diferenca = exp1 - exp2;
        // preenche com 0
        m2ComOculto = "0".repeat(diferenca) + m2ComOculto;
        m2ComOculto = m2ComOculto.substring(0, 24); //organiza o tamanho da mantissa
        exp2 = exp1;
    } else if (exp2 > exp1) {
        let diferenca = exp2 - exp1;
        m1ComOculto = "0".repeat(diferenca) + m1ComOculto;
        m1ComOculto = m1ComOculto.substring(0, 24);
        exp1 = exp2;
    }

    //converte as mantissas binárias p/ inteiros p/ soma
    let valM1 = parseInt(m1ComOculto, 2) * (num1 < 0 ? -1 : 1);
    let valM2 = parseInt(m2ComOculto, 2) * (num2 < 0 ? -1 : 1);

    let somaMantissas = valM1 + valM2;
    if (somaMantissas === 0) return 0;

    // converte p decimal real
    // calculo com bit da mantissa
    let resultadoDecimalSimulado = somaMantissas * Math.pow(2, exp1 - 23);

    return resultadoDecimalSimulado;
}

// interacao com usuario/inputs
let input1 = prompt('Digite o primeiro número decimal: ');
let input2 = prompt('Digite o segundo número decimal: ');

const n1 = parseFloat(input1);
const n2 = parseFloat(input2);

const ieee1 = floatParaIEEE754(n1);
const ieee2 = floatParaIEEE754(n2);

console.log(`\n Representações IEEE 754 `);
console.log(`Número ${n1}: [Sinal: ${ieee1.sinal}] [Expoente: ${ieee1.expoente}] [Mantissa: ${ieee1.mantissa}]`);
console.log(`Número ${n2}: [Sinal: ${ieee2.sinal}] [Expoente: ${ieee2.expoente}] [Mantissa: ${ieee2.mantissa}]`);

// executa as operações da linguagem e IEEE754
const resultadoNormal = n1 + n2;
const resultadoSimulado = somarIEEE754(n1, n2);
const ieeeResultado = floatParaIEEE754(resultadoSimulado);

console.log(`\n Resultados da Operacao `);
console.log(`Resultado em Decimal: ${resultadoSimulado}`);
console.log(`Resultado em IEEE 754: [Sinal: ${ieeeResultado.sinal}] [Expoente: ${ieeeResultado.expoente}] [Mantissa: ${ieeeResultado.mantissa}]`);

console.log(`\n Comparação Direta(entre as operações) `);
console.log(`Operação da linguagem: ${resultadoNormal}`);
console.log(`Operação da calculadora:  ${resultadoSimulado}`);