#include <iostream>
#include <cmath>
using namespace std;

int solveQuartic(double a, double b, double c, double x[]) {
    if (a == 0 && b == 0 && c == 0) {
        return -1; // vô số nghiệm
    }

    if (a == 0 && b == 0) {
        return 0; // vô nghiệm
    }

    if (a == 0) {
        double y = -c / b;
        if (y < 0) return 0;
        x[0] = sqrt(y);
        x[1] = -sqrt(y);
        return 2;
    }

    double delta = b * b - 4 * a * c;
    if (delta < 0) return 0;
    double y1 = (-b + sqrt(delta)) / (2 * a);
    double y2 = (-b - sqrt(delta)) / (2 * a);
    int count = 0;
    if (y1 >= 0) {
        x[count++] = sqrt(y1);
        x[count++] = -sqrt(y1);
    }
    if (y2 >= 0 && y2 != y1) {
        x[count++] = sqrt(y2);
        x[count++] = -sqrt(y2);
    }
    return count;
}

int main() {
    struct TestCase {
        int id;
        double a, b, c;
    };

    TestCase tests[] = {
        {1, 0, 0, 0},
        {2, 0, 0, 5},
        {3, 0, -5, 20},
        {4, 0, 5, 20},
        {5, 1, 1, 1},
        {6, 1, -4, 4},
        {7, 1, 4, 4},
        {8, 1, -5, 4},
        {9, 1, 3, -4},
        {10, 1, 5, 4}
    };

    int numTests = sizeof(tests) / sizeof(tests[0]);

    for (int i = 0; i < numTests; i++) {
        double x[4];
        int n = solveQuartic(tests[i].a, tests[i].b, tests[i].c, x);

        cout << "Test " << tests[i].id
             << " (a=" << tests[i].a
             << ", b=" << tests[i].b
             << ", c=" << tests[i].c << "): ";

        if (n == -1) {
            cout << "Infinite solutions" << endl;
        } else if (n == 0) {
            cout << "No solution" << endl;
        } else {
            cout << n << " solution(s): ";
            for (int j = 0; j < n; j++) {
                cout << x[j] << " ";
            }
            cout << endl;
        }
    }

    return 0;
}
