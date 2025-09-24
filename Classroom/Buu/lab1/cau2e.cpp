#include <iostream>
using namespace std;

int findMax(int num1, int num2, int num3) {
    int max = 0;
    if ((num1 > num2) && (num1 > num3))
        max = num1;
    if ((num2 > num1) && (num2 > num3))
        max = num2;
    if ((num3 > num1) && (num3 > num2))
        max = num3;
    return max;
}

int main() {
    int testCases[4][3] = {
        {10, 5, 2},  // tất cả khác nhau
        {5, 5, 2},   // num1=num2>num3
        {2, 5, 5},   // num2=num3>num1
        {7, 7, 7}    // tất cả bằng nhau
    };

    for (int i = 0; i < 4; i++) {
        int a = testCases[i][0];
        int b = testCases[i][1];
        int c = testCases[i][2];
        cout << "Test " << i+1 << " ("
             << a << "," << b << "," << c << "): "
             << findMax(a, b, c) << endl;
    }
    return 0;
}
